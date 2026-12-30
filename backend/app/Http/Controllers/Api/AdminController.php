<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CryptoWallet;
use App\Models\Deposit;
use App\Models\IncomeLog;
use App\Models\Investment;
use App\Models\SupportTicket;
use App\Models\SystemSetting;
use App\Models\TicketMessage;
use App\Models\User;
use App\Models\Withdrawal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function overview()
    {
        return response()->json([
            'stats' => [
                'total_users' => User::where('role', 'user')->count(),
                'active_users' => User::where('role', 'user')->where('status', 'Active')->count(),
                'total_deposits_inr' => (float) Deposit::where('status', 'Completed')->sum('amount_inr'),
                'pending_deposits' => Deposit::where('status', 'Pending')->count(),
                'total_investments_inr' => (float) Investment::sum('amount'),
                'total_withdrawals_inr' => (float) Withdrawal::where('status', 'Completed')->sum('amount_inr'),
                'pending_withdrawals' => Withdrawal::where('status', 'Pending')->count(),
                'open_tickets' => SupportTicket::where('status', '!=', 'Closed')->count(),
            ],
        ]);
    }

    public function users(Request $request)
    {
        $query = User::where('role', 'user')->with('sponsor:id,uid,username');
        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(fn ($q) => $q->where('uid', 'like', "%{$s}%")
                ->orWhere('username', 'like', "%{$s}%")
                ->orWhere('email', 'like', "%{$s}%"));
        }
        return response()->json(['users' => $query->orderByDesc('id')->get()]);
    }

    public function toggleUserStatus(Request $request, int $id)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:Active,Inactive,Suspended'],
        ]);
        $user = User::where('role', 'user')->findOrFail($id);
        $user->update(['status' => $validated['status']]);
        return response()->json(['message' => 'User status updated.', 'user' => $user]);
    }

    public function adjustWallet(Request $request, int $id)
    {
        $validated = $request->validate([
            'wallet' => ['required', 'in:main_wallet,fund_wallet'],
            'action' => ['required', 'in:credit,debit'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:10000000'],
            'remark' => ['nullable', 'string', 'max:200'],
        ]);

        $user = DB::transaction(function () use ($id, $validated) {
            $user = User::where('role', 'user')->lockForUpdate()->findOrFail($id);
            $col = $validated['wallet'];
            $amt = round((float) $validated['amount'], 2);

            if ($validated['action'] === 'debit') {
                if ((float) $user->$col < $amt) {
                    abort(422, 'Insufficient balance for debit.');
                }
                $user->decrement($col, $amt);
            } else {
                $user->increment($col, $amt);
            }
            return $user->fresh();
        });

        return response()->json(['message' => 'Wallet adjusted successfully.', 'user' => $user]);
    }

    public function deposits()
    {
        return response()->json([
            'deposits' => Deposit::with('user:id,uid,username,email')->orderByDesc('created_at')->get(),
        ]);
    }

    public function reviewDeposit(Request $request, int $id)
    {
        $validated = $request->validate([
            'action' => ['required', 'in:approve,reject'],
            'admin_remark' => ['nullable', 'string', 'max:255'],
        ]);

        $deposit = DB::transaction(function () use ($request, $id, $validated) {
            $deposit = Deposit::lockForUpdate()->findOrFail($id);
            if ($deposit->status !== 'Pending') {
                abort(422, 'Deposit has already been reviewed.');
            }

            if ($validated['action'] === 'approve') {
                $user = User::lockForUpdate()->findOrFail($deposit->user_id);
                $user->increment('fund_wallet', (float) $deposit->amount_inr);
                $deposit->update([
                    'status' => 'Completed',
                    'admin_remark' => $validated['admin_remark'] ?? 'Approved by Admin',
                    'reviewed_by' => $request->user()->id,
                    'reviewed_at' => now(),
                ]);
            } else {
                $deposit->update([
                    'status' => 'Rejected',
                    'admin_remark' => $validated['admin_remark'] ?? 'Rejected by Admin',
                    'reviewed_by' => $request->user()->id,
                    'reviewed_at' => now(),
                ]);
            }

            return $deposit->fresh('user:id,uid,username,email');
        });

        return response()->json(['message' => "Deposit {$deposit->status}.", 'deposit' => $deposit]);
    }

    public function withdrawals()
    {
        return response()->json([
            'withdrawals' => Withdrawal::with('user:id,uid,username,email')->orderByDesc('created_at')->get(),
        ]);
    }

    public function reviewWithdrawal(Request $request, int $id)
    {
        $validated = $request->validate([
            'action' => ['required', 'in:approve,reject'],
            'tx_hash' => ['nullable', 'string', 'max:140'],
            'admin_remark' => ['nullable', 'string', 'max:255'],
        ]);

        $withdrawal = DB::transaction(function () use ($request, $id, $validated) {
            $w = Withdrawal::lockForUpdate()->findOrFail($id);
            if ($w->status !== 'Pending') {
                abort(422, 'Withdrawal already reviewed.');
            }

            if ($validated['action'] === 'approve') {
                $txHash = $validated['tx_hash'] ?: ('0x' . bin2hex(random_bytes(32)));
                $sandboxWallet = CryptoWallet::where('address', $w->destination_address)
                    ->where('is_sandbox', true)
                    ->lockForUpdate()
                    ->first();
                if ($sandboxWallet) {
                    $sandboxWallet->increment('usdt_balance', (float) $w->amount_usdt);
                }

                $w->update([
                    'status' => 'Completed',
                    'tx_hash' => $txHash,
                    'admin_remark' => $validated['admin_remark'] ?? 'Crypto payout settled',
                    'reviewed_by' => $request->user()->id,
                    'reviewed_at' => now(),
                ]);
            } else {
                // Refund main_wallet on rejection
                $user = User::lockForUpdate()->findOrFail($w->user_id);
                $user->increment('main_wallet', (float) $w->amount_inr);
                $w->update([
                    'status' => 'Rejected',
                    'admin_remark' => $validated['admin_remark'] ?? 'Rejected & refunded to Main Wallet',
                    'reviewed_by' => $request->user()->id,
                    'reviewed_at' => now(),
                ]);
            }

            return $w->fresh('user:id,uid,username,email');
        });

        return response()->json(['message' => "Withdrawal {$withdrawal->status}.", 'withdrawal' => $withdrawal]);
    }

    public function triggerRoiDistribution(Request $request)
    {
        $validated = $request->validate([
            'payout_date' => ['nullable', 'date'],
        ]);

        $targetDate = !empty($validated['payout_date'])
            ? \Carbon\Carbon::parse($validated['payout_date'])->setTime(12, 0, 0)
            : now();
        $dateStr = $targetDate->toDateString();

        $count = 0;
        $skipped = 0;
        $totalDistributed = 0.0;

        DB::transaction(function () use (&$count, &$skipped, &$totalDistributed, $targetDate, $dateStr) {
            $investments = Investment::where('status', 'Active')->get();
            foreach ($investments as $inv) {
                $user = User::where('id', $inv->beneficiary_id)->lockForUpdate()->first();
                if (!$user || $user->status !== 'Active') {
                    continue;
                }

                $remark = "Daily Stake Holder Reward ({$inv->package_name} {$inv->amount} USDT) [{$dateStr}]";
                $alreadyCredited = IncomeLog::where('user_id', $user->id)
                    ->where('type', 'roi')
                    ->whereDate('created_at', $dateStr)
                    ->where('remark', 'like', "%({$inv->package_name}%")
                    ->exists();

                if ($alreadyCredited) {
                    $skipped++;
                    continue;
                }

                $rawRoi = round((float) $inv->amount * ((float) $inv->daily_roi_percent / 100), 2);
                $remainingCap = max(0, (float) $user->capping_limit - (float) $user->capping_earned);
                $credited = min($rawRoi, $remainingCap);

                if ($credited > 0) {
                    $user->increment('roi_income', $credited);
                    $user->increment('main_wallet', $credited);
                    $user->increment('capping_earned', $credited);

                    $log = new IncomeLog([
                        'user_id' => $user->id,
                        'type' => 'roi',
                        'amount' => $credited,
                        'remark' => $remark,
                    ]);
                    $log->created_at = $targetDate;
                    $log->updated_at = $targetDate;
                    $log->save();

                    $count++;
                    $totalDistributed += $credited;
                }
            }
        });

        return response()->json([
            'message' => "ROI Distributed for {$dateStr}: {$count} credited (Total " . round($totalDistributed, 2) . " USDT), {$skipped} already credited for this date.",
        ]);
    }

    public function tickets()
    {
        return response()->json([
            'tickets' => SupportTicket::with(['user:id,uid,username', 'messages.sender:id,uid,username,role'])
                ->orderByDesc('created_at')
                ->get(),
        ]);
    }

    public function replyTicket(Request $request, int $id)
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'min:1', 'max:2000'],
            'status' => ['nullable', 'in:Open,Pending,Waiting,Closed'],
        ]);

        $ticket = SupportTicket::findOrFail($id);
        $msg = TicketMessage::create([
            'ticket_id' => $ticket->id,
            'sender_id' => $request->user()->id,
            'sender_role' => 'admin',
            'message' => $validated['message'],
        ]);

        $ticket->update(['status' => $validated['status'] ?? 'Pending']);

        return response()->json(['message' => 'Admin reply sent.', 'ticket_message' => $msg]);
    }

    public function updateTicketStatus(Request $request, int $id)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:Open,Pending,Waiting,Closed'],
        ]);

        $ticket = SupportTicket::findOrFail($id);
        $ticket->update(['status' => $validated['status']]);

        return response()->json(['message' => 'Ticket status updated.', 'ticket' => $ticket]);
    }

    public function settings()
    {
        return response()->json([
            'settings' => SystemSetting::pluck('value', 'key'),
        ]);
    }

    public function updateSettings(Request $request)
    {
        $validated = $request->validate([
            'usdt_rate' => ['required', 'numeric', 'min:1'],
            'withdrawal_fee_percent' => ['required', 'numeric', 'min:0', 'max:50'],
            'min_withdrawal_inr' => ['required', 'numeric', 'min:1'],
            'sandbox_auto_settle' => ['required', 'in:0,1'],
            'announcement' => ['required', 'string', 'max:500'],
            'company_usdt_address' => ['required', 'string', 'max:120'],
            'company_btc_address' => ['required', 'string', 'max:120'],
            'crypto_mode' => ['sometimes', 'in:sandbox,metamask_bep20,nowpayments_sandbox,nowpayments_live'],
            'nowpayments_api_key' => ['nullable', 'string', 'max:200'],
            'nowpayments_ipn_secret' => ['nullable', 'string', 'max:200'],
            'bsc_rpc_url' => ['nullable', 'url', 'max:255'],
            'bsc_chain_id' => ['nullable', 'string', 'max:20'],
            'usdt_contract_address' => ['nullable', 'string', 'max:120'],
        ]);

        foreach ($validated as $key => $val) {
            if ($val !== null) {
                SystemSetting::setValue($key, (string) $val);
            }
        }

        return response()->json(['message' => 'System settings updated.', 'settings' => SystemSetting::pluck('value', 'key')]);
    }

    public function genealogy(Request $request)
    {
        $search = trim((string) $request->query('search', ''));
        $userId = $request->query('user_id');

        $root = null;
        if ($userId) {
            $root = User::find($userId);
        } elseif ($search !== '') {
            $root = User::where('uid', $search)
                ->orWhere('username', $search)
                ->orWhere('email', $search)
                ->orWhere('username', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->first();
        }
        if (!$root) {
            $root = User::where('email', 'user@gmail.com')->first()
                ?? User::where('role', 'user')->orderBy('id')->first()
                ?? User::orderBy('id')->first();
        }
        if (!$root) {
            return response()->json(['tree' => null, 'stats' => [], 'users_list' => []]);
        }

        $allUsers = User::select('id', 'uid', 'username', 'first_name', 'last_name', 'email', 'status', 'package_value', 'main_wallet', 'sponsor_id', 'role')
            ->orderBy('id')
            ->get();

        $bySponsor = $allUsers->groupBy('sponsor_id');
        $visited = [];
        $stats = [
            'total_downlines' => 0,
            'active_count' => 0,
            'inactive_count' => 0,
            'direct_count' => ($bySponsor->get($root->id) ?? collect())->count(),
            'total_business' => 0.0,
            'levels_deep' => 0,
        ];

        $buildTree = function (User $node, int $depth) use (&$buildTree, $bySponsor, &$visited, &$stats) {
            $visited[$node->id] = true;
            if ($depth > 0) {
                $stats['total_downlines']++;
                if (strtolower((string) $node->status) === 'active') {
                    $stats['active_count']++;
                } else {
                    $stats['inactive_count']++;
                }
                $stats['total_business'] += (float) $node->package_value;
                if ($depth > $stats['levels_deep']) {
                    $stats['levels_deep'] = $depth;
                }
            }

            $children = ($depth < 8)
                ? ($bySponsor->get($node->id) ?? collect())->filter(fn ($c) => !isset($visited[$c->id]))->values()
                : collect();

            return [
                'id' => $node->id,
                'uid' => $node->uid,
                'username' => $node->username,
                'name' => trim("{$node->first_name} {$node->last_name}"),
                'email' => $node->email,
                'status' => $node->status,
                'package_value' => (float) $node->package_value,
                'main_wallet' => (float) $node->main_wallet,
                'level' => $depth,
                'direct_count' => ($bySponsor->get($node->id) ?? collect())->count(),
                'children' => $children->map(fn ($c) => $buildTree($c, $depth + 1))->values(),
            ];
        };

        $tree = $buildTree($root, 0);
        $stats['total_business'] = round($stats['total_business'], 2);

        $usersList = $allUsers->where('role', '!=', 'admin')->take(40)->map(fn ($u) => [
            'id' => $u->id,
            'uid' => $u->uid,
            'username' => $u->username,
            'email' => $u->email,
            'name' => trim("{$u->first_name} {$u->last_name}"),
        ])->values();

        return response()->json([
            'tree' => $tree,
            'stats' => $stats,
            'users_list' => $usersList,
        ]);
    }
}
