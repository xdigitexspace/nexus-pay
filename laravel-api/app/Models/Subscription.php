<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Subscription extends Model {
    protected $fillable = [
        'user_id', 'plan', 'amount_paid', 'currency',
        'payment_reference', 'status', 'starts_at', 'expires_at',
    ];
    protected function casts(): array {
        return ['starts_at' => 'datetime', 'expires_at' => 'datetime', 'amount_paid' => 'decimal:2'];
    }
    public function user() { return $this->belongsTo(User::class); }
}
