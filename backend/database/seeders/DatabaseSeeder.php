<?php

namespace Database\Seeders;

use App\Models\CryptoWallet;
use App\Models\Deposit;
use App\Models\IncomeLog;
use App\Models\Investment;
use App\Models\Package;
use App\Models\SupportTicket;
use App\Models\SystemSetting;
use App\Models\TicketMessage;
use App\Models\Transfer;
use App\Models\User;
use App\Models\Withdrawal;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // System Settings
        $settings = [
            'usdt_rate' => '1',
            'withdrawal_fee_percent' => '5',
            'min_withdrawal_inr' => '10',
            'sandbox_auto_settle' => '1',
            'announcement' => 'Welcome to Level4 Solutions: We don\'t just build apps, we lift your business to the next level. High-performance crypto & MLM solutions for a digital world.',
            'company_usdt_address' => '0x4F8a91D3bC22E7812A0019c5D8eB77f10009A312',
            'company_btc_address' => 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
            'crypto_mode' => 'sandbox',
            'bsc_rpc_url' => 'https://bsc-dataseed.binance.org/',
            'bsc_chain_id' => '0x38',
            'usdt_contract_address' => '0x55d398326f99059fF775485246999027B3197955',
        ];
        foreach ($settings as $key => $value) {
            SystemSetting::setValue($key, $value);
        }

        // Packages
        $packages = [
            ['name' => 'Starter Package', 'min_amount' => 30, 'max_amount' => 99, 'daily_roi_percent' => 0.75, 'direct_bonus_percent' => 10, 'capping_multiplier' => 2],
            ['name' => 'Silver Package', 'min_amount' => 100, 'max_amount' => 499, 'daily_roi_percent' => 1.00, 'direct_bonus_percent' => 10, 'capping_multiplier' => 2],
            ['name' => 'Gold Package', 'min_amount' => 500, 'max_amount' => 999, 'daily_roi_percent' => 1.25, 'direct_bonus_percent' => 12, 'capping_multiplier' => 2.5],
            ['name' => 'Platinum Package', 'min_amount' => 1000, 'max_amount' => 1999, 'daily_roi_percent' => 1.50, 'direct_bonus_percent' => 15, 'capping_multiplier' => 3],
            ['name' => 'Crown VIP Package', 'min_amount' => 2000, 'max_amount' => 50000, 'daily_roi_percent' => 1.80, 'direct_bonus_percent' => 15, 'capping_multiplier' => 3],
        ];
        foreach ($packages as $pkg) {
            Package::updateOrCreate(['name' => $pkg['name']], $pkg);
        }

        // Admin Account
        $admin = User::create([
            'uid' => '1000001',
            'username' => 'admin',
            'first_name' => 'Super',
            'last_name' => 'Admin',
            'email' => 'admin@level4.com',
            'mobile' => '+91 9999999999',
            'password' => Hash::make('Admin@1234'),
            'role' => 'admin',
            'wallet_address' => '0x4F8a91D3bC22E7812A0019c5D8eB77f10009A312',
            'status' => 'Active',
            'package_value' => 0,
            'main_wallet' => 0,
            'fund_wallet' => 0,
            'activated_at' => now()->subMonths(8),
        ]);

        // Demo User matching reference dashboard
        $demoUser = User::create([
            'uid' => '1234567',
            'username' => 'user1234567',
            'first_name' => 'company',
            'last_name' => 'user',
            'email' => 'user@gmail.com',
            'mobile' => '+91 9876543210',
            'password' => Hash::make('User@1234'),
            'role' => 'user',
            'sponsor_id' => null,
            'wallet_address' => '0x9CB001f22E5FadCEC82FDE5fAfC77f34F5641018',
            'status' => 'Active',
            'package_value' => 2030.00,
            'main_wallet' => 5566.36,
            'fund_wallet' => 10091830.00,
            'roi_income' => 7.36,
            'direct_income' => 220.00,
            'tour_reward' => 0.00,
            'capping_limit' => 2030.00,
            'capping_earned' => 220.00,
            'activated_at' => '2025-06-11 10:00:00',
            'created_at' => '2025-06-11 10:00:00',
        ]);

        // Test Crypto Wallet for Demo User
        CryptoWallet::create([
            'user_id' => $demoUser->id,
            'label' => 'MetaMask Test Sandbox (BEP20)',
            'address' => '0x9CB001f22E5FadCEC82FDE5fAfC77f34F5641018',
            'network' => 'BNB Smart Chain (BEP20)',
            'usdt_balance' => 5000.000000,
            'bnb_balance' => 1.500000,
            'is_connected' => true,
            'is_sandbox' => true,
        ]);

        // Downline Network (7 members across 3 generations)
        $l1a = User::create([
            'uid' => '2345671',
            'username' => 'arjun_k',
            'first_name' => 'Arjun',
            'last_name' => 'Kapoor',
            'email' => 'arjun@example.com',
            'mobile' => '+91 9811111111',
            'password' => Hash::make('User@1234'),
            'sponsor_id' => $demoUser->id,
            'wallet_address' => '0x1111222233334444555566667777888899990001',
            'status' => 'Active',
            'package_value' => 1500.00,
            'main_wallet' => 450.00,
            'fund_wallet' => 1200.00,
            'capping_limit' => 3000.00,
            'activated_at' => now()->subDays(45),
        ]);

        $l1b = User::create([
            'uid' => '2345672',
            'username' => 'priya_s',
            'first_name' => 'Priya',
            'last_name' => 'Sharma',
            'email' => 'priya@example.com',
            'mobile' => '+91 9822222222',
            'password' => Hash::make('User@1234'),
            'sponsor_id' => $demoUser->id,
            'wallet_address' => '0x1111222233334444555566667777888899990002',
            'status' => 'Active',
            'package_value' => 1200.00,
            'main_wallet' => 320.00,
            'fund_wallet' => 800.00,
            'capping_limit' => 2400.00,
            'activated_at' => now()->subDays(30),
        ]);

        $l1c = User::create([
            'uid' => '2345673',
            'username' => 'rohan_v',
            'first_name' => 'Rohan',
            'last_name' => 'Verma',
            'email' => 'rohan@example.com',
            'mobile' => '+91 9833333333',
            'password' => Hash::make('User@1234'),
            'sponsor_id' => $demoUser->id,
            'wallet_address' => '0x1111222233334444555566667777888899990003',
            'status' => 'Active',
            'package_value' => 800.00,
            'main_wallet' => 120.00,
            'fund_wallet' => 400.00,
            'capping_limit' => 1600.00,
            'activated_at' => now()->subDays(22),
        ]);

        // Level 2 & 3
        $l2a = User::create([
            'uid' => '3456781',
            'username' => 'neha_m',
            'first_name' => 'Neha',
            'last_name' => 'Mehta',
            'email' => 'neha@example.com',
            'mobile' => '+91 9844444444',
            'password' => Hash::make('User@1234'),
            'sponsor_id' => $l1a->id,
            'status' => 'Active',
            'package_value' => 600.00,
            'activated_at' => now()->subDays(18),
        ]);

        $l2b = User::create([
            'uid' => '3456782',
            'username' => 'vikram_r',
            'first_name' => 'Vikram',
            'last_name' => 'Rao',
            'email' => 'vikram@example.com',
            'mobile' => '+91 9855555555',
            'password' => Hash::make('User@1234'),
            'sponsor_id' => $l1b->id,
            'status' => 'Active',
            'package_value' => 500.00,
            'activated_at' => now()->subDays(14),
        ]);

        User::create([
            'uid' => '3456783',
            'username' => 'ananya_p',
            'first_name' => 'Ananya',
            'last_name' => 'Patel',
            'email' => 'ananya@example.com',
            'mobile' => '+91 9866666666',
            'password' => Hash::make('User@1234'),
            'sponsor_id' => $l1c->id,
            'status' => 'Active',
            'package_value' => 400.00,
            'activated_at' => now()->subDays(10),
        ]);

        User::create([
            'uid' => '4567891',
            'username' => 'kabir_d',
            'first_name' => 'Kabir',
            'last_name' => 'Das',
            'email' => 'kabir@example.com',
            'mobile' => '+91 9877777777',
            'password' => Hash::make('User@1234'),
            'sponsor_id' => $l2a->id,
            'status' => 'Inactive',
            'package_value' => 0.00,
        ]);

        // Seed Income Logs
        IncomeLog::create(['user_id' => $demoUser->id, 'source_user_id' => $l1a->id, 'type' => 'direct', 'amount' => 120.00, 'remark' => 'Direct Sponsor Bonus from arjun_k (10%)', 'created_at' => now()->subDays(10)]);
        IncomeLog::create(['user_id' => $demoUser->id, 'source_user_id' => $l1b->id, 'type' => 'direct', 'amount' => 100.00, 'remark' => 'Direct Sponsor Bonus from priya_s (10%)', 'created_at' => now()->subDays(8)]);
        IncomeLog::create(['user_id' => $demoUser->id, 'type' => 'roi', 'amount' => 4.10, 'remark' => 'Daily Stake Holder Reward (Package ₹2,030)', 'created_at' => now()->subDays(2)]);
        IncomeLog::create(['user_id' => $demoUser->id, 'type' => 'roi', 'amount' => 3.26, 'remark' => 'Daily Stake Holder Reward (Package ₹2,030)', 'created_at' => now()->subDays(1)]);

        // Seed Deposits
        Deposit::create([
            'user_id' => $demoUser->id,
            'type' => 'web3_usdt',
            'payment_method' => 'USDT_BEP20',
            'amount_usdt' => 100.000000,
            'amount_inr' => 8500.00,
            'tx_hash' => '0x88f12c9b4a7e1d0f9b33e8c2198a45c67d12e90f88112233445566778899aabb',
            'wallet_address' => '0x9CB001f22E5FadCEC82FDE5fAfC77f34F5641018',
            'status' => 'Completed',
            'created_at' => now()->subDays(12),
        ]);

        // Seed Investments
        Investment::create([
            'buyer_id' => $demoUser->id,
            'beneficiary_id' => $demoUser->id,
            'package_id' => 5,
            'package_name' => 'Crown VIP Package',
            'amount' => 2030.00,
            'daily_roi_percent' => 1.80,
            'capping_multiplier' => 3.00,
            'status' => 'Active',
            'created_at' => '2025-06-11 10:05:00',
        ]);

        // Seed Withdrawals
        Withdrawal::create([
            'user_id' => $demoUser->id,
            'wallet_source' => 'main_wallet',
            'amount_inr' => 500.00,
            'fee_inr' => 25.00,
            'net_inr' => 475.00,
            'amount_usdt' => 5.588235,
            'destination_address' => '0x9CB001f22E5FadCEC82FDE5fAfC77f34F5641018',
            'network' => 'BNB Smart Chain (BEP20)',
            'tx_hash' => '0x3a9b77c2d11e409f8a12b6c4e9f0011223344556677889900aabbccddeeff1122',
            'is_test_payout' => true,
            'status' => 'Completed',
            'reviewed_by' => $admin->id,
            'reviewed_at' => now()->subDays(5),
            'created_at' => now()->subDays(5),
        ]);

        // Seed Transfers
        Transfer::create([
            'from_user_id' => $demoUser->id,
            'to_user_id' => $demoUser->id,
            'type' => 'internal_convert',
            'amount' => 1000.00,
            'fee' => 0.00,
            'status' => 'Completed',
            'remark' => 'Fund Wallet to Main Wallet (1:1 Instant)',
            'created_at' => now()->subDays(7),
        ]);

        // Seed Support Ticket
        $ticket = SupportTicket::create([
            'user_id' => $demoUser->id,
            'ticket_number' => 'TKT-10042',
            'name' => 'company user',
            'email' => 'user@gmail.com',
            'subject' => 'BEP20 Test Wallet Verification',
            'description' => 'Hello support, confirming my BEP20 test wallet is connected for USDT deposits and withdrawals.',
            'status' => 'Open',
        ]);

        TicketMessage::create([
            'ticket_id' => $ticket->id,
            'sender_id' => $demoUser->id,
            'sender_role' => 'user',
            'message' => 'Hello support, confirming my BEP20 test wallet is connected for USDT deposits and withdrawals.',
        ]);
        TicketMessage::create([
            'ticket_id' => $ticket->id,
            'sender_id' => $admin->id,
            'sender_role' => 'admin',
            'message' => 'Your BEP20 Sandbox Wallet is active and verified for instant test deposits & payouts!',
        ]);

        $this->call(DemoGenealogySeeder::class);
    }
}
