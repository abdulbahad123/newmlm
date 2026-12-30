<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CryptoGatewayController;
use App\Http\Controllers\Api\CryptoSandboxController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\FinancialController;
use App\Http\Controllers\Api\IncomeController;
use App\Http\Controllers\Api\NetworkController;
use App\Http\Controllers\Api\SupportController;
use Illuminate\Support\Facades\Route;

// Public Auth Routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('/demo-login', [AuthController::class, 'demoLogin'])->middleware('throttle:login');

// Public NOWPayments IPN Webhook (HMAC-SHA512 verified)
Route::post('/crypto/gateway/ipn', [CryptoGatewayController::class, 'ipnWebhook']);

// Authenticated User Routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    Route::get('/dashboard/summary', [DashboardController::class, 'summary']);

    // Crypto Wallet Sandbox (Razorpay-Test-Mode style for BEP20 USDT)
    Route::prefix('crypto')->group(function () {
        Route::get('/wallets', [CryptoSandboxController::class, 'wallets']);
        Route::post('/wallets', [CryptoSandboxController::class, 'createWallet']);
        Route::post('/wallets/connect', [CryptoSandboxController::class, 'connectWallet']);
        Route::delete('/wallets/{id}', [CryptoSandboxController::class, 'deleteWallet']);
        Route::post('/wallets/faucet', [CryptoSandboxController::class, 'faucet'])->middleware('throttle:financial');
        Route::post('/deposit', [CryptoSandboxController::class, 'simulateDeposit'])->middleware('throttle:financial');

        // Real On-Chain MetaMask & NOWPayments Gateway (Sandbox / Live)
        Route::get('/mode', [CryptoGatewayController::class, 'modeInfo']);
        Route::post('/metamask/verify', [CryptoGatewayController::class, 'verifyMetamaskDeposit'])->middleware('throttle:financial');
        Route::post('/gateway/create', [CryptoGatewayController::class, 'createGatewayPayment'])->middleware('throttle:financial');
        Route::get('/gateway/status/{paymentId}', [CryptoGatewayController::class, 'checkGatewayPayment']);
    });

    // Financials
    Route::get('/fund/add-history', [FinancialController::class, 'addFundHistory']);
    Route::get('/fund-request/details', [FinancialController::class, 'manualFundDetails']);
    Route::post('/fund-request', [FinancialController::class, 'submitManualFundRequest'])->middleware('throttle:financial');
    Route::get('/fund-request/history', [FinancialController::class, 'manualFundHistory']);
    Route::post('/fund/transfer', [FinancialController::class, 'transferFund'])->middleware('throttle:financial');
    Route::get('/fund/transfer-history', [FinancialController::class, 'transferHistory']);
    Route::post('/fund/convert', [FinancialController::class, 'convertFund'])->middleware('throttle:financial');
    Route::get('/fund/convert-history', [FinancialController::class, 'convertHistory']);

    // Packages & Topup
    Route::get('/packages', [FinancialController::class, 'packages']);
    Route::post('/topup', [FinancialController::class, 'topup'])->middleware('throttle:financial');
    Route::get('/orders', [FinancialController::class, 'orderHistory']);

    // Crypto Withdrawal
    Route::post('/withdraw', [FinancialController::class, 'withdraw'])->middleware('throttle:financial');
    Route::get('/withdrawals', [FinancialController::class, 'withdrawalHistory']);

    // Network & Ranks
    Route::get('/network/direct', [NetworkController::class, 'directUsers']);
    Route::get('/network/team', [NetworkController::class, 'teamUsers']);
    Route::get('/network/genealogy', [NetworkController::class, 'genealogy']);
    Route::get('/ranks', [NetworkController::class, 'rankAchievement']);

    // Income Reports
    Route::get('/income/details/{type}', [IncomeController::class, 'details']);
    Route::get('/income/report', [IncomeController::class, 'generalReport']);
    Route::get('/income/export', [IncomeController::class, 'exportCsv']);

    // Support Center
    Route::get('/support/tickets', [SupportController::class, 'index']);
    Route::post('/support/tickets', [SupportController::class, 'store']);
    Route::post('/support/tickets/{id}/reply', [SupportController::class, 'reply']);

    // Admin Panel Routes (Protected by EnsureAdminMiddleware)
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/overview', [AdminController::class, 'overview']);
        Route::get('/genealogy', [AdminController::class, 'genealogy']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{id}/status', [AdminController::class, 'toggleUserStatus']);
        Route::post('/users/{id}/wallet', [AdminController::class, 'adjustWallet']);
        Route::get('/deposits', [AdminController::class, 'deposits']);
        Route::post('/deposits/{id}/review', [AdminController::class, 'reviewDeposit']);
        Route::get('/withdrawals', [AdminController::class, 'withdrawals']);
        Route::post('/withdrawals/{id}/review', [AdminController::class, 'reviewWithdrawal']);
        Route::post('/roi/distribute', [AdminController::class, 'triggerRoiDistribution']);
        Route::get('/tickets', [AdminController::class, 'tickets']);
        Route::post('/tickets/{id}/reply', [AdminController::class, 'replyTicket']);
        Route::patch('/tickets/{id}/status', [AdminController::class, 'updateTicketStatus']);
        Route::get('/settings', [AdminController::class, 'settings']);
        Route::put('/settings', [AdminController::class, 'updateSettings']);
    });
});
