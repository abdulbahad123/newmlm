<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CryptoWallet;
use App\Models\Deposit;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CryptoSandboxController extends Controller
{
    public function wallets(Request $request)
    {
        $wallets = CryptoWallet::where('user_id', $request->user()->id)
            ->orderByDesc('is_connected')
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'wallets' => $wallets,
            'usdt_rate' => (float) SystemSetting::getValue('usdt_rate', '85'),
        ]);
    }

    public function createWallet(Request $request)
    {
        $validated = $request->validate([
            'label' => ['nullable', 'string', 'max:80'],
            'network' => ['nullable', 'in:BNB Smart Chain (BEP20),Ethereum (ERC20),TRON (TRC20)'],
        ]);

        $network = $validated['network'] ?? 'BNB Smart Chain (BEP20)';

        $wallet = DB::transaction(function () use ($request, $validated, $network) {
            CryptoWallet::where('user_id', $request->user()->id)->update(['is_connected' => false]);

            if ($network === 'TRON (TRC20)') {
                $chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
                $address = 'T';
                for ($i = 0; $i < 33; $i++) {
                    $address .= $chars[random_int(0, strlen($chars) - 1)];
                }
            } else {
                $address = '0x' . bin2hex(random_bytes(20));
            }

            $shortNet = str_contains($network, 'ERC20') ? 'ERC20' : (str_contains($network, 'TRC20') ? 'TRC20' : 'BEP20');

            $wallet = CryptoWallet::create([
                'user_id' => $request->user()->id,
                'label' => $validated['label'] ?? "{$shortNet} Test Wallet #" . random_int(100, 999),
                'address' => $address,
                'network' => $network,
                'usdt_balance' => 2500.000000,
                'bnb_balance' => 1.500000,
                'is_connected' => true,
                'is_sandbox' => true,
            ]);

            $request->user()->update(['wallet_address' => $address]);
            return $wallet;
        });

        return response()->json(['message' => "{$network} test wallet created & connected.", 'wallet' => $wallet], 201);
    }

    public function connectWallet(Request $request)
    {
        $validated = $request->validate([
            'wallet_id' => ['required', 'integer'],
        ]);

        $wallet = CryptoWallet::where('user_id', $request->user()->id)
            ->where('id', $validated['wallet_id'])
            ->firstOrFail();

        DB::transaction(function () use ($request, $wallet) {
            CryptoWallet::where('user_id', $request->user()->id)->update(['is_connected' => false]);
            $wallet->update(['is_connected' => true]);
            $request->user()->update(['wallet_address' => $wallet->address]);
        });

        return response()->json(['message' => 'Wallet connected.', 'wallet' => $wallet->fresh()]);
    }

    public function deleteWallet(Request $request, int $id)
    {
        $user = $request->user();
        $total = CryptoWallet::where('user_id', $user->id)->count();
        if ($total <= 1) {
            return response()->json(['message' => 'Cannot remove your only remaining wallet.'], 422);
        }

        $wallet = CryptoWallet::where('user_id', $user->id)->where('id', $id)->firstOrFail();

        DB::transaction(function () use ($user, $wallet) {
            $wasConnected = $wallet->is_connected;
            $wallet->delete();

            if ($wasConnected) {
                $next = CryptoWallet::where('user_id', $user->id)->orderByDesc('id')->first();
                if ($next) {
                    $next->update(['is_connected' => true]);
                    $user->update(['wallet_address' => $next->address]);
                }
            }
        });

        return response()->json(['message' => 'Test wallet removed.']);
    }

    public function faucet(Request $request)
    {
        $validated = $request->validate([
            'wallet_id' => ['required', 'integer'],
        ]);

        $wallet = CryptoWallet::where('user_id', $request->user()->id)
            ->where('id', $validated['wallet_id'])
            ->where('is_sandbox', true)
            ->firstOrFail();

        $wallet->increment('usdt_balance', 1000);
        $wallet->increment('bnb_balance', 0.25);

        return response()->json([
            'message' => '+1,000.00 Test USDT & +0.25 Test BNB minted to your sandbox wallet!',
            'wallet' => $wallet->fresh(),
        ]);
    }

    public function simulateDeposit(Request $request)
    {
        $validated = $request->validate([
            'wallet_id' => ['required', 'integer'],
            'amount_usdt' => ['required', 'numeric', 'min:0.001', 'max:5000'],
        ]);

        $amountUsdt = round((float) $validated['amount_usdt'], 6);
        $usdtRate = (float) SystemSetting::getValue('usdt_rate', '85');
        $amountInr = round($amountUsdt * $usdtRate, 2);
        $gasFeeBnb = 0.00042;

        $result = DB::transaction(function () use ($request, $validated, $amountUsdt, $amountInr, $gasFeeBnb) {
            $wallet = CryptoWallet::where('user_id', $request->user()->id)
                ->where('id', $validated['wallet_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if ((float) $wallet->usdt_balance < $amountUsdt) {
                abort(422, 'Insufficient Test USDT balance in connected wallet. Use Faucet to mint Test USDT.');
            }
            if ((float) $wallet->bnb_balance < $gasFeeBnb) {
                abort(422, 'Insufficient Test BNB for BEP20 gas fee.');
            }

            $wallet->decrement('usdt_balance', $amountUsdt);
            $wallet->decrement('bnb_balance', $gasFeeBnb);

            $txHash = $wallet->network === 'TRON (TRC20)'
                ? bin2hex(random_bytes(32))
                : '0x' . bin2hex(random_bytes(32));

            $method = str_contains($wallet->network, 'ERC20')
                ? 'USDT_ERC20'
                : (str_contains($wallet->network, 'TRC20') ? 'USDT_TRC20' : 'USDT_BEP20');

            $deposit = Deposit::create([
                'user_id' => $request->user()->id,
                'type' => 'web3_usdt',
                'payment_method' => $method,
                'amount_usdt' => $amountUsdt,
                'amount_inr' => $amountInr,
                'tx_hash' => $txHash,
                'wallet_address' => $wallet->address,
                'status' => 'Completed',
            ]);

            $user = User::where('id', $request->user()->id)->lockForUpdate()->first();
            $user->increment('fund_wallet', $amountInr);

            return [
                'deposit' => $deposit,
                'wallet' => $wallet->fresh(),
                'fund_wallet' => $user->fresh()->fund_wallet,
            ];
        });

        return response()->json([
            'message' => "Web3 BEP20 Deposit Confirmed! ₹{$amountInr} credited to your Fund Wallet.",
            ...$result,
        ]);
    }
}
