<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\IncomeLog;
use Illuminate\Http\Request;

class IncomeController extends Controller
{
    public function details(Request $request, string $type)
    {
        if (!in_array($type, ['roi', 'direct', 'bonanza'], true)) {
            abort(404, 'Invalid income type.');
        }

        $logs = IncomeLog::where('user_id', $request->user()->id)
            ->where('type', $type)
            ->with('sourceUser:id,uid,username')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'type' => $type,
            'total' => round((float) $logs->sum('amount'), 2),
            'logs' => $logs,
        ]);
    }

    public function generalReport(Request $request)
    {
        $query = IncomeLog::where('user_id', $request->user()->id)
            ->with('sourceUser:id,uid,username');

        $range = $request->input('range', 'overall');
        if ($range === 'today') {
            $query->whereDate('created_at', today());
        } elseif ($range === 'yesterday') {
            $query->whereDate('created_at', today()->subDay());
        } elseif ($range === 'last_7_days') {
            $query->where('created_at', '>=', now()->subDays(7));
        } elseif ($range === 'custom') {
            if ($request->filled('from_date')) {
                $query->whereDate('created_at', '>=', $request->from_date);
            }
            if ($request->filled('to_date')) {
                $query->whereDate('created_at', '<=', $request->to_date);
            }
        }

        $logs = $query->orderByDesc('created_at')->get();

        $roiTotal = round((float) $logs->where('type', 'roi')->sum('amount'), 2);
        $directTotal = round((float) $logs->where('type', 'direct')->sum('amount'), 2);
        $bonanzaTotal = round((float) $logs->where('type', 'bonanza')->sum('amount'), 2);
        $total = round($roiTotal + $directTotal + $bonanzaTotal, 2);

        $thisMonth = round((float) IncomeLog::where('user_id', $request->user()->id)
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->sum('amount'), 2);

        $daysCount = max(1, $logs->groupBy(fn ($l) => $l->created_at->format('Y-m-d'))->count());

        return response()->json([
            'summary' => [
                'roi_total' => $roiTotal,
                'direct_total' => $directTotal,
                'bonanza_total' => $bonanzaTotal,
                'grand_total' => $total,
                'total_sources' => 3,
                'average_daily' => round($total / $daysCount, 2),
                'this_month' => $thisMonth,
            ],
            'logs' => $logs,
        ]);
    }

    public function exportCsv(Request $request)
    {
        $logs = IncomeLog::where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();

        $csv = "ID,Type,Amount (INR),Remark,Date\n";
        foreach ($logs as $log) {
            $remark = str_replace('"', '""', $log->remark);
            $csv .= "{$log->id},{$log->type},{$log->amount},\"{$remark}\",{$log->created_at->toDateTimeString()}\n";
        }

        return response($csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="income-report.csv"',
        ]);
    }
}
