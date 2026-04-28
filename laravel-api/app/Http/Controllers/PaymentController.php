<?php
namespace App\Http\Controllers;

use App\Models\{Channel, Transaction};
use App\Services\MpesaService;
use Illuminate\Http\Request;

class PaymentController extends Controller {
    private const SANDBOX_LIMIT = 2;

    public function stkPush(Request $request, MpesaService $mpesa) {
        $data = $request->validate([
            'phoneNumber'      => 'required|string',
            'amount'           => 'required|numeric|min:1',
            'accountReference' => 'required|string|max:12',
            'transactionDesc'  => 'required|string|max:13',
            'channelId'        => 'nullable|integer',
        ]);

        $user = $request->apiUser;

        // Check sandbox limits
        $mode = $user->effectiveMode();
        if ($mode === 'sandbox') {
            if ($user->sandbox_transactions_used >= self::SANDBOX_LIMIT) {
                return response()->json([
                    'error'              => 'SANDBOX_LIMIT_REACHED',
                    'message'            => 'Sandbox limit reached. Subscribe to go live.',
                    'activationRequired' => true,
                ], 403);
            }
        }

        // Resolve channel
        $channel = null;
        if (!empty($data['channelId'])) {
            $channel = Channel::where('id', $data['channelId'])
                              ->where('user_id', $user->id)
                              ->where('is_active', true)
                              ->first();
            if (!$channel) {
                return response()->json(['error' => 'INVALID_CHANNEL', 'message' => 'Channel not found or not yours'], 400);
            }
        } else {
            $channel = Channel::where('user_id', $user->id)
                              ->where('is_default', true)
                              ->where('is_active', true)
                              ->first();
        }

        $callbackUrl = rtrim(config('app.url'), '/') . '/api/payments/callback';

        try {
            $result = $mpesa->stkPush([
                'phone_number'      => $data['phoneNumber'],
                'amount'            => $data['amount'],
                'account_reference' => $data['accountReference'],
                'transaction_desc'  => $data['transactionDesc'],
                'callback_url'      => $callbackUrl,
                'merchant_till'     => ($channel && $channel->channel_type === 'till') ? $channel->account_number : null,
            ]);

            $tx = Transaction::create([
                'user_id'             => $user->id,
                'channel_id'          => $channel?->id,
                'checkout_request_id' => $result['CheckoutRequestID'],
                'merchant_request_id' => $result['MerchantRequestID'],
                'phone_number'        => $data['phoneNumber'],
                'amount'              => $data['amount'],
                'status'              => 'pending',
                'account_reference'   => $data['accountReference'],
                'transaction_desc'    => $data['transactionDesc'],
            ]);

            if ($mode === 'sandbox') {
                $user->increment('sandbox_transactions_used');
            }

            $remaining = $mode === 'sandbox' ? self::SANDBOX_LIMIT - $user->sandbox_transactions_used : null;

            return response()->json([
                'checkoutRequestId'          => $result['CheckoutRequestID'],
                'merchantRequestId'          => $result['MerchantRequestID'],
                'responseCode'               => $result['ResponseCode'],
                'responseDescription'        => $result['ResponseDescription'],
                'customerMessage'            => $result['CustomerMessage'],
                'transactionId'              => $tx->id,
                'channelId'                  => $channel?->id,
                'sandboxMode'                => $mode === 'sandbox',
                'sandboxTransactionsRemaining'=> $remaining,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['error' => 'MPESA_ERROR', 'message' => $e->getMessage()], 502);
        }
    }

    public function callback(Request $request) {
        try {
            $stk = $request->input('Body.stkCallback');
            if (!$stk) return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);

            $checkoutId  = $stk['CheckoutRequestID'];
            $resultCode  = $stk['ResultCode'];
            $resultDesc  = $stk['ResultDesc'] ?? '';
            $receiptNum  = null;
            $metadata    = null;

            if ($resultCode === 0 && isset($stk['CallbackMetadata']['Item'])) {
                $items = $stk['CallbackMetadata']['Item'];
                $receipt = collect($items)->firstWhere('Name', 'MpesaReceiptNumber');
                $receiptNum = $receipt['Value'] ?? null;
                $metadata   = $items;
            }

            $status = match(true) {
                $resultCode === 0    => 'completed',
                $resultCode === 1032 => 'cancelled',
                default              => 'failed',
            };

            Transaction::where('checkout_request_id', $checkoutId)->update([
                'status'             => $status,
                'status_code'        => (string) $resultCode,
                'status_description' => $resultDesc,
                'mpesa_receipt_number' => $receiptNum,
                'callback_metadata'  => $metadata,
            ]);
        } catch (\Throwable $e) {
            // Always return 200 to Safaricom
        }
        return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
    }

    public function status(Request $request, string $checkoutRequestId) {
        $tx = Transaction::where('checkout_request_id', $checkoutRequestId)
                         ->where('user_id', $request->apiUser->id)
                         ->first();
        if (!$tx) {
            return response()->json(['error' => 'NOT_FOUND', 'message' => 'Transaction not found'], 404);
        }
        return response()->json([
            'checkoutRequestId'  => $tx->checkout_request_id,
            'status'             => $tx->status,
            'mpesaReceiptNumber' => $tx->mpesa_receipt_number,
            'amount'             => $tx->amount,
            'phoneNumber'        => $tx->phone_number,
            'channelId'          => $tx->channel_id,
            'createdAt'          => $tx->created_at,
            'updatedAt'          => $tx->updated_at,
        ]);
    }
}
