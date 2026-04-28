<?php
namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;

class MpesaService {
    private string $consumerKey;
    private string $consumerSecret;
    private string $shortCode;
    private string $passkey;
    private string $env;
    private string $baseUrl;

    public function __construct() {
        $this->consumerKey    = config('mpesa.consumer_key');
        $this->consumerSecret = config('mpesa.consumer_secret');
        $this->shortCode      = config('mpesa.short_code');
        $this->passkey        = config('mpesa.passkey');
        $this->env            = config('mpesa.env', 'sandbox');
        $this->baseUrl        = $this->env === 'production'
            ? 'https://api.safaricom.co.ke'
            : 'https://sandbox.safaricom.co.ke';
    }

    private function getToken(): string {
        return Cache::remember('mpesa_token', 3500, function () {
            $response = Http::withBasicAuth($this->consumerKey, $this->consumerSecret)
                ->get("{$this->baseUrl}/oauth/v1/generate?grant_type=client_credentials");
            return $response->json('access_token');
        });
    }

    public function stkPush(array $params): array {
        $timestamp = now()->format('YmdHis');
        $password  = base64_encode($this->shortCode . $this->passkey . $timestamp);

        $payload = [
            'BusinessShortCode' => $this->shortCode,
            'Password'          => $password,
            'Timestamp'         => $timestamp,
            'TransactionType'   => isset($params['merchant_till'])
                ? 'CustomerBuyGoodsOnline'
                : 'CustomerPayBillOnline',
            'Amount'            => (int) $params['amount'],
            'PartyA'            => $params['phone_number'],
            'PartyB'            => $params['merchant_till'] ?? $this->shortCode,
            'PhoneNumber'       => $params['phone_number'],
            'CallBackURL'       => $params['callback_url'],
            'AccountReference'  => $params['account_reference'],
            'TransactionDesc'   => $params['transaction_desc'],
        ];

        $response = Http::withToken($this->getToken())
            ->post("{$this->baseUrl}/mpesa/stkpush/v1/processrequest", $payload);

        if ($response->failed()) {
            throw new \RuntimeException($response->json('errorMessage') ?? 'STK Push failed');
        }

        return $response->json();
    }
}
