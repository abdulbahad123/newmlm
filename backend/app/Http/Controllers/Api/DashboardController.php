<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CryptoWallet;
use App\Models\IncomeLog;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function summary(Request $request)
    {
        $user = $request->user()->load('sponsor:id,uid,username,first_name,last_name');

        // BFS to compute network stats
        $directs = User::where('sponsor_id', $user->id)->get(['id', 'status', 'package_value']);
        $directCount = $directs->count();
        $activeDirectCount = $directs->where('status', 'Active')->count();

        $totalGen = 0;
        $activeGen = 0;
        $teamBusiness = 0.0;
        $queue = $directs->pluck('id')->all();
        $visited = [$user->id => true];

        foreach ($directs as $d) {
            $visited[$d->id] = true;
            $totalGen++;
            if ($d->status === 'Active') {
                $activeGen++;
            }
            $teamBusiness += (float) $d->package_value;
        }

        $level = 1;
        while (!empty($queue) && $level < 10) {
            $children = User::whereIn('sponsor_id', $queue)->get(['id', 'status', 'package_value']);
            $queue = [];
            foreach ($children as $child) {
                if (!isset($visited[$child->id])) {
                    $visited[$child->id] = true;
                    $queue[] = $child->id;
                    $totalGen++;
                    if ($child->status === 'Active') {
                        $activeGen++;
                    }
                    $teamBusiness += (float) $child->package_value;
                }
            }
            $level++;
        }

        $today = now()->startOfDay();
        $todayRoi = (float) IncomeLog::where('user_id', $user->id)->where('type', 'roi')->where('created_at', '>=', $today)->sum('amount');
        $todayDirect = (float) IncomeLog::where('user_id', $user->id)->where('type', 'direct')->where('created_at', '>=', $today)->sum('amount');
        $todayBonanza = (float) IncomeLog::where('user_id', $user->id)->where('type', 'bonanza')->where('created_at', '>=', $today)->sum('amount');

        $recentEarnings = IncomeLog::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->limit(25)
            ->get();

        $connectedWallet = CryptoWallet::where('user_id', $user->id)
            ->where('is_connected', true)
            ->first();

        $cappingLimit = (float) $user->capping_limit;
        $cappingEarned = (float) $user->capping_earned;
        $cappingPercent = $cappingLimit > 0 ? min(100, round(($cappingEarned / $cappingLimit) * 100, 1)) : 0;

        $buildTree = function (User $node, int $depth) use (&$buildTree) {
            $children = $depth < 3
                ? User::where('sponsor_id', $node->id)->orderBy('id')->get()
                : collect();

            return [
                'id' => $node->id,
                'uid' => $node->uid,
                'username' => $node->username,
                'name' => trim("{$node->first_name} {$node->last_name}"),
                'status' => $node->status,
                'package_value' => (float) $node->package_value,
                'level' => $depth,
                'children' => $children->map(fn ($c) => $buildTree($c, $depth + 1))->values(),
            ];
        };

        return response()->json([
            'user' => $user,
            'connected_wallet' => $connectedWallet,
            'network_tree' => $buildTree($user, 0),
            'kpis' => [
                'roi_income' => (float) $user->roi_income,
                'today_roi' => $todayRoi,
                'direct_income' => (float) $user->direct_income,
                'today_direct' => $todayDirect,
                'tour_reward' => (float) $user->tour_reward,
                'today_bonanza' => $todayBonanza,
                'total_revenue' => round((float) $user->roi_income + (float) $user->direct_income + (float) $user->tour_reward, 2),
            ],
            'network' => [
                'direct' => $directCount,
                'active_direct' => $activeDirectCount,
                'total_gen' => $totalGen,
                'active_gen' => $activeGen,
                'team_business' => round($teamBusiness, 2),
            ],
            'capping' => [
                'limit' => $cappingLimit,
                'earned' => $cappingEarned,
                'balance' => max(0, round($cappingLimit - $cappingEarned, 2)),
                'percent' => $cappingPercent,
            ],
            'recent_earnings' => $recentEarnings,
            'settings' => [
                'announcement' => SystemSetting::getValue('announcement', 'Welcome to Level4 Solutions!'),
                'usdt_rate' => (float) SystemSetting::getValue('usdt_rate', '85'),
                'withdrawal_fee_percent' => (float) SystemSetting::getValue('withdrawal_fee_percent', '5'),
                'min_withdrawal_inr' => (float) SystemSetting::getValue('min_withdrawal_inr', '10'),
                'sandbox_auto_settle' => SystemSetting::getValue('sandbox_auto_settle', '1') === '1',
            ],
        ]);
    }
}
