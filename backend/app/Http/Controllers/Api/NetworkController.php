<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class NetworkController extends Controller
{
    private function computeSubtreeBusiness(int $rootId): float
    {
        $total = 0.0;
        $queue = [$rootId];
        $visited = [$rootId => true];
        $depth = 0;

        while (!empty($queue) && $depth < 12) {
            $users = User::whereIn('id', $queue)->get(['id', 'package_value']);
            foreach ($users as $u) {
                $total += (float) $u->package_value;
            }
            $children = User::whereIn('sponsor_id', $queue)->pluck('id')->all();
            $queue = [];
            foreach ($children as $cid) {
                if (!isset($visited[$cid])) {
                    $visited[$cid] = true;
                    $queue[] = $cid;
                }
            }
            $depth++;
        }

        return round($total, 2);
    }

    public function directUsers(Request $request)
    {
        $query = User::where('sponsor_id', $request->user()->id)
            ->with('sponsor:id,uid,username');

        if ($request->filled('status') && $request->status !== 'All') {
            $query->where('status', $request->status);
        }
        if ($request->filled('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->filled('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $members = $query->orderByDesc('created_at')->get()->map(function ($m) {
            $m->team_business = $this->computeSubtreeBusiness($m->id) - (float) $m->package_value;
            return $m;
        });

        return response()->json(['members' => $members]);
    }

    public function teamUsers(Request $request)
    {
        $user = $request->user();
        $maxLevel = 10;
        $results = [];
        $queue = [$user->id];
        $visited = [$user->id => true];

        for ($level = 1; $level <= $maxLevel; $level++) {
            if (empty($queue)) {
                break;
            }
            $children = User::whereIn('sponsor_id', $queue)
                ->with('sponsor:id,uid,username')
                ->get();

            $nextQueue = [];
            foreach ($children as $child) {
                if (!isset($visited[$child->id])) {
                    $visited[$child->id] = true;
                    $nextQueue[] = $child->id;
                    $child->level = $level;
                    $child->team_business = $this->computeSubtreeBusiness($child->id) - (float) $child->package_value;
                    $results[] = $child;
                }
            }
            $queue = $nextQueue;
        }

        $collection = collect($results);

        if ($request->filled('status') && $request->status !== 'All') {
            $collection = $collection->where('status', $request->status);
        }
        if ($request->filled('level') && $request->level !== 'All') {
            $collection = $collection->where('level', (int) $request->level);
        }
        if ($request->filled('from_date')) {
            $collection = $collection->filter(fn ($u) => $u->created_at >= $request->from_date);
        }
        if ($request->filled('to_date')) {
            $collection = $collection->filter(fn ($u) => $u->created_at <= $request->to_date . ' 23:59:59');
        }

        return response()->json(['members' => $collection->values()]);
    }

    public function rankAchievement(Request $request)
    {
        $directs = User::where('sponsor_id', $request->user()->id)->get();
        $legs = $directs->map(function ($d) {
            return [
                'uid' => $d->uid,
                'username' => $d->username,
                'name' => trim("{$d->first_name} {$d->last_name}"),
                'business' => $this->computeSubtreeBusiness($d->id),
            ];
        })->sortByDesc('business')->values();

        $leg1 = $legs->get(0)['business'] ?? 0;
        $leg2 = $legs->get(1)['business'] ?? 0;
        $leg3Plus = $legs->slice(2)->sum('business');
        $totalBusiness = round($leg1 + $leg2 + $leg3Plus, 2);

        $ranks = [
            ['name' => 'Silver', 'target' => 100000, 'reward' => '$2,500 or MacBook Pro'],
            ['name' => 'Gold', 'target' => 250000, 'reward' => '$5,000 or International Trip'],
            ['name' => 'Platinum', 'target' => 500000, 'reward' => '$10,000 or Rolex Submariner Watch'],
            ['name' => 'Diamond', 'target' => 1000000, 'reward' => '$20,000 or Harley Davidson'],
            ['name' => 'Crown Diamond', 'target' => 2500000, 'reward' => '$50,000 or Mercedes Benz GLA'],
            ['name' => 'Crown Ambassador', 'target' => 5000000, 'reward' => '$1 Lakh or Jaguar Car'],
            ['name' => 'Double Crown Ambassador', 'target' => 7500000, 'reward' => '$2.5 Lakh or Dream Villa'],
            ['name' => 'President Ambassador', 'target' => 10000000, 'reward' => '$5 Lakh or Lamborghini'],
        ];

        $evaluated = collect($ranks)->map(function ($r) use ($leg1, $leg2, $leg3Plus) {
            $req1 = $r['target'] * 0.40;
            $req2 = $r['target'] * 0.40;
            $req3 = $r['target'] * 0.20;
            $qualifiedBusiness = min($leg1, $req1) + min($leg2, $req2) + min($leg3Plus, $req3);
            $progress = round(($qualifiedBusiness / $r['target']) * 100, 1);

            return [
                ...$r,
                'req_leg1' => $req1,
                'req_leg2' => $req2,
                'req_leg3' => $req3,
                'qualified_business' => round($qualifiedBusiness, 2),
                'progress' => min(100, $progress),
                'achieved' => $leg1 >= $req1 && $leg2 >= $req2 && $leg3Plus >= $req3,
            ];
        });

        $pendingWithdrawals = (float) \App\Models\Withdrawal::where('user_id', $request->user()->id)
            ->where('status', 'Pending')
            ->sum('amount_usdt');

        $thisMonthBusiness = (float) User::where('sponsor_id', $request->user()->id)
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->sum('package_value');

        return response()->json([
            'legs' => [
                'leg1' => $leg1,
                'leg2' => $leg2,
                'leg3_plus' => $leg3Plus,
                'total_business' => $totalBusiness,
                'this_month_business' => round($thisMonthBusiness, 2),
                'pending_rewards' => round($pendingWithdrawals, 2),
                'breakdown' => $legs,
            ],
            'ranks' => $evaluated,
        ]);
    }

    public function genealogy(Request $request)
    {
        $root = $request->user();
        $allUsers = User::select('id', 'uid', 'username', 'first_name', 'last_name', 'email', 'status', 'package_value', 'main_wallet', 'sponsor_id')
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
                'status' => $node->status,
                'package_value' => (float) $node->package_value,
                'level' => $depth,
                'direct_count' => ($bySponsor->get($node->id) ?? collect())->count(),
                'children' => $children->map(fn ($c) => $buildTree($c, $depth + 1))->values(),
            ];
        };

        $tree = $buildTree($root, 0);
        $stats['total_business'] = round($stats['total_business'], 2);

        return response()->json(['tree' => $tree, 'stats' => $stats]);
    }
}
