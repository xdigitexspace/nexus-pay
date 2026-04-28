<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\{
    AuthController, ChannelController, PaymentController,
    ApiKeyController, TransactionController, DashboardController, SubscriptionController
};

// Health
Route::get('/healthz', fn() => response()->json(['status' => 'ok']));

// Auth
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login',    [AuthController::class, 'login']);
Route::middleware('auth.jwt')->group(function () {
    Route::get('/auth/me',    [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
});

// API Keys (JWT required)
Route::middleware('auth.jwt')->group(function () {
    Route::get('/keys',          [ApiKeyController::class, 'index']);
    Route::post('/keys',         [ApiKeyController::class, 'store']);
    Route::delete('/keys/{id}',  [ApiKeyController::class, 'destroy']);
});

// Settlement Channels (JWT required)
Route::middleware('auth.jwt')->group(function () {
    Route::get('/channels',                       [ChannelController::class, 'index']);
    Route::post('/channels',                      [ChannelController::class, 'store']);
    Route::put('/channels/{id}',                  [ChannelController::class, 'update']);
    Route::delete('/channels/{id}',               [ChannelController::class, 'destroy']);
    Route::post('/channels/{id}/default',         [ChannelController::class, 'setDefault']);
});

// Payments (API key required)
Route::middleware('api.key')->group(function () {
    Route::post('/payments/stkpush',              [PaymentController::class, 'stkPush']);
    Route::get('/payments/status/{id}',           [PaymentController::class, 'status']);
});
Route::post('/payments/callback',                 [PaymentController::class, 'callback']); // public

// Transactions (JWT required)
Route::middleware('auth.jwt')->group(function () {
    Route::get('/transactions',                   [TransactionController::class, 'index']);
});

// Dashboard (JWT required)
Route::middleware('auth.jwt')->group(function () {
    Route::get('/dashboard/stats',                [DashboardController::class, 'stats']);
});

// Subscription (JWT required)
Route::middleware('auth.jwt')->group(function () {
    Route::get('/subscription',                   [SubscriptionController::class, 'status']);
    Route::get('/subscription/plans',             [SubscriptionController::class, 'plans']);
    Route::post('/subscription/activate',         [SubscriptionController::class, 'activate']);
});
