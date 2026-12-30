<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoGenealogySeeder extends Seeder
{
    public function run(): void
    {
        $root = User::where('email', 'user@gmail.com')->first()
            ?? User::where('role', 'user')->orderBy('id')->first();

        if (!$root) {
            $this->command?->warn('Demo user not found. Run DatabaseSeeder first.');
            return;
        }

        $passwordHash = Hash::make('User@1234');
        $packages = [100, 250, 500, 1000, 1500, 2000];
        $createdIds = [];

        // Build 125 downline users across 5 levels:
        // L1: 1..5 (5), L2: 6..25 (20), L3: 26..65 (40), L4: 66..105 (40), L5: 106..125 (20)
        for ($i = 1; $i <= 125; $i++) {
            if ($i <= 5) {
                $sponsorId = $root->id;
            } elseif ($i <= 25) {
                $parentIdx = (int) ceil(($i - 5) / 4); // 1..5
                $sponsorId = $createdIds[$parentIdx] ?? $root->id;
            } elseif ($i <= 65) {
                $parentIdx = 5 + (int) ceil(($i - 25) / 2); // 6..25
                $sponsorId = $createdIds[$parentIdx] ?? $root->id;
            } elseif ($i <= 105) {
                $parentIdx = 25 + ($i - 65); // 26..65
                $sponsorId = $createdIds[$parentIdx] ?? $root->id;
            } else {
                $parentIdx = 65 + ($i - 105); // 66..85
                $sponsorId = $createdIds[$parentIdx] ?? $root->id;
            }

            $isActive = ($i % 7 !== 0);
            $pkgVal = $isActive ? $packages[$i % count($packages)] : 0;

            $user = User::updateOrCreate(
                ['email' => "demouser{$i}@gmail.com"],
                [
                    'uid' => (string) (2001000 + $i),
                    'username' => "demouser{$i}",
                    'first_name' => 'Demo',
                    'last_name' => "User {$i}",
                    'mobile' => '+91 98' . str_pad((string) (10000000 + $i), 8, '0', STR_PAD_LEFT),
                    'password' => $passwordHash,
                    'role' => 'user',
                    'sponsor_id' => $sponsorId,
                    'status' => $isActive ? 'Active' : 'Inactive',
                    'package_value' => $pkgVal,
                    'main_wallet' => $isActive ? round($pkgVal * 0.15, 2) : 0,
                    'fund_wallet' => $isActive ? 100.00 : 0,
                    'capping_limit' => $pkgVal * 3,
                    'activated_at' => $isActive ? now()->subDays(130 - $i) : null,
                ]
            );

            $createdIds[$i] = $user->id;
        }

        $this->command?->info("Seeded 125 downline users (demouser1..demouser125) under {$root->email}.");
    }
}
