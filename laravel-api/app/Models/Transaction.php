<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model {
    protected $fillable = [
        'user_id', 'channel_id', 'checkout_request_id', 'merchant_request_id',
        'mpesa_receipt_number', 'phone_number', 'amount', 'status',
        'account_reference', 'transaction_desc',
        'status_code', 'status_description', 'callback_metadata',
    ];
    protected function casts(): array {
        return ['callback_metadata' => 'array', 'amount' => 'decimal:2'];
    }
    public function user()    { return $this->belongsTo(User::class); }
    public function channel() { return $this->belongsTo(Channel::class); }
}
