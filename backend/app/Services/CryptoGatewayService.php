<?php

namespace App\Services;

use App\Models\SystemSetting;
use Illuminate\Support\Facades\Http;

class CryptoGatewayService
{
    public function getMode(): string
    {
        return SystemSetting::getValue('crypto_mode', 'sandbox');
    }

    public function getNowPaymentsBaseUrl(): string
    {
        return $this->getMode() === 'nowpayments_live'
            ? 'https://api.nowpayments.io/v1'
            : 'https://api-sandbox.nowpayments.io/v1';
    }

    public function createNowPaymentsPayment(float $priceAmountUsd, string $orderId, string $ipnUrl, string $payCurrency = 'usdtbsc'): array
    {
        $apiKey = SystemSetting::getValue('nowpayments_api_key', env('NOWPAYMENTS_API_KEY', ''));
        if (!$apiKey) {
            abort(422, 'NOWPayments API Key is not configured in Admin Settings.');
        }

        $response = Http::withHeaders([
            'x-api-key' => $apiKey,
            'Content-Type' => 'application/json',
        ])->timeout(15)->post($this->getNowPaymentsBaseUrl() . '/payment', [
            'price_amount' => $priceAmountUsd,
            'price_currency' => 'usd',
            'pay_currency' => $payCurrency,
            'ipn_callback_url' => $ipnUrl,
            'order_id' => $orderId,
            'order_description' => "Nooryak Fund Deposit #{$orderId}",
        ]);

        if (!$response->successful()) {
            $msg = $response->json('message') ?? 'NOWPayments API error.';
            abort(422, "Crypto Gateway Error: {$msg}");
        }

        return $response->json();
    }

    public function getNowPaymentsStatus(string $paymentId): array
    {
        $apiKey = SystemSetting::getValue('nowpayments_api_key', env('NOWPAYMENTS_API_KEY', ''));
        if (!$apiKey) {
            abort(422, 'NOWPayments API Key is not configured.');
        }

        $response = Http::withHeaders([
            'x-api-key' => $apiKey,
        ])->timeout(15)->get($this->getNowPaymentsBaseUrl() . "/payment/{$paymentId}");

        if (!$response->successful()) {
            abort(422, 'Unable to fetch payment status from NOWPayments.');
        }

        return $response->json();
    }

    public function verifyNowPaymentsIpn(array $payload, ?string $signature): bool
    {
        $secret = SystemSetting::getValue('nowpayments_ipn_secret', env('NOWPAYMENTS_IPN_SECRET', ''));
        if (!$secret || !$signature) {
            return false;
        }
        ksort($payload);
        $sortedJson = json_encode($payload, JSON_UNESCAPED_SLASHES);
        $expected = hash_hmac('sha512', $sortedJson, trim($secret));
        return hash_equals($expected, $signature);
    }

    public function verifyBscTransaction(string $txHash): array
    {
        $rpcUrl = SystemSetting::getValue('bsc_rpc_url', 'https://bsc-dataseed.binance.org/');

        $receiptResp = Http::timeout(12)->post($rpcUrl, [
            'jsonrpc' => '2.0',
            'id' => 1,
            'method' => 'eth_getTransactionReceipt',
            'params' => [$txHash],
        ]);

        if (!$receiptResp->successful()) {
            abort(422, 'Failed to reach BSC RPC node to verify transaction.');
        }

        $receipt = $receiptResp->json('result');
        if (!$receipt) {
            abort(422, 'Transaction not confirmed on-chain yet. Wait a few seconds and retry.');
        }

        if (($receipt['status'] ?? '') !== '0x1') {
            abort(422, 'On-chain transaction failed or reverted.');
        }

        return $receipt;
    }
}
