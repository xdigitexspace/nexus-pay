<?php
namespace App\Http\Controllers;

use App\Models\Subscription;
use Illuminate\Http\Request;

class SubscriptionController extends Controller {
    private const MONTHLY_FEE_USD = 200.00;

    public function status(Request $request) {
        $user = $request->user();
        $active = $user->activeSubscription();
        return response()->json([
            'mode'              => $user->effectiveMode(),
            'plan'              => $active?->plan,
            'status'            => $active ? 'active' : ($user->mode === 'active' ? 'expired' : 'sandbox'),
            'expiresAt'         => $active?->expires_at,
            'monthlyFeeUsd'     => self::MONTHLY_FEE_USD,
            'sandboxTransactionsUsed'      => $user->sandbox_transactions_used,
            'sandboxTransactionsLimit'     => 2,
        ]);
    }

    public function activate(Request $request) {
        $data = $request->validate([
            'paymentReference' => 'required|string|max:255',
            'plan'             => 'in:monthly',
        ]);

        $user = $request->user();
        $plan = $data['plan'] ?? 'monthly';

        $starts = now();
        $expires = now()->addMonth();

        // If already has an active subscription, extend it
        $existing = $user->activeSubscription();
        if ($existing) {
            $starts  = $existing->expires_at;
            $expires = $existing->expires_at->addMonth();
        }

        Subscription::create([
            'user_id'           => $user->id,
            'plan'              => $plan,
            'amount_paid'       => self::MONTHLY_FEE_USD,
            'currency'          => 'USD',
            'payment_reference' => $data['paymentReference'],
            'status'            => 'active',
            'starts_at'         => $starts,
            'expires_at'        => $expires,
        ]);

        $user->update([
            'mode'                    => 'active',
            'subscription_type'       => $plan,
            'subscription_expires_at' => $expires,
        ]);

        return response()->json([
            'message'   => 'Subscription activated successfully',
            'plan'      => $plan,
            'expiresAt' => $expires,
        ]);
    }

    public function plans() {
        return response()->json([
            'plans' => [
                [
                    'id'          => 'monthly',
                    'name'        => 'Monthly',
                    'priceUsd'    => self::MONTHLY_FEE_USD,
                    'description' => 'Unlimited live transactions. Full M-Pesa integration.',
                    'features'    => [
                        'Unlimited STK Push transactions',
                        'Multiple settlement channels (Till + Bank Account)',
                        'Real-time webhooks',
                        'API access with multiple keys',
                        'Priority support',
                    ],
                ],
            ],
        ]);
    }
}
