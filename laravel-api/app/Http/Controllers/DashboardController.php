<?php
namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller {
    public function stats(Request $request) {
        $userId = $request->user()->id;

        $totals = Transaction::where('user_id', $userId)
            ->selectRaw('count(*) as total, sum(case when status="completed" then 1 else 0 end) as success,
                         sum(case when status="failed" then 1 else 0 end) as failed,
                         sum(case when status="pending" then 1 else 0 end) as pending,
                         sum(case when status="completed" then amount else 0 end) as volume')
            ->first();

        $today = Transaction::where('user_id', $userId)->whereDate('created_at', today())
            ->selectRaw('count(*) as count, sum(case when status="completed" then amount else 0 end) as volume')
            ->first();

        $successRate = $totals->total > 0
            ? round(($totals->success / $totals->total) * 100, 1)
            : 0;

        return response()->json([
            'totalTransactions'       => (int) $totals->total,
            'successfulTransactions'  => (int) $totals->success,
            'failedTransactions'      => (int) $totals->failed,
            'pendingTransactions'     => (int) $totals->pending,
            'totalVolume'             => number_format((float) $totals->volume, 2, '.', ''),
            'todayVolume'             => number_format((float) $today->volume, 2, '.', ''),
            'todayTransactions'       => (int) $today->count,
            'successRate'             => $successRate,
        ]);
    }
}
