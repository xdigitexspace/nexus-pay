<?php
namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;

class TransactionController extends Controller {
    public function index(Request $request) {
        $query = Transaction::where('user_id', $request->user()->id)->with('channel');

        if ($request->has('status')) $query->where('status', $request->status);

        $total  = $query->count();
        $page   = max(1, (int) $request->query('page', 1));
        $limit  = min(100, max(1, (int) $request->query('limit', 20)));
        $txs    = $query->latest()->skip(($page - 1) * $limit)->take($limit)->get();

        return response()->json([
            'transactions' => $txs->map(fn($t) => [
                'id'                 => $t->id,
                'checkoutRequestId'  => $t->checkout_request_id,
                'mpesaReceiptNumber' => $t->mpesa_receipt_number,
                'phoneNumber'        => $t->phone_number,
                'amount'             => $t->amount,
                'status'             => $t->status,
                'accountReference'   => $t->account_reference,
                'transactionDesc'    => $t->transaction_desc,
                'channelId'          => $t->channel_id,
                'channelName'        => $t->channel?->channel_name,
                'createdAt'          => $t->created_at,
                'updatedAt'          => $t->updated_at,
            ]),
            'total' => $total,
            'page'  => $page,
            'limit' => $limit,
        ]);
    }
}
