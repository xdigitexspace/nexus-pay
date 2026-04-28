<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable {
    use HasFactory;

    protected $fillable = [
        'email', 'password', 'business_name', 'mode',
        'sandbox_transactions_used', 'subscription_type',
        'subscription_expires_at', 'is_active',
    ];

    protected $hidden = ['password'];

    protected function casts(): array {
        return [
            'password'               => 'hashed',
            'is_active'              => 'boolean',
            'subscription_expires_at'=> 'datetime',
        ];
    }

    public function apiKeys()      { return $this->hasMany(ApiKey::class); }
    public function channels()     { return $this->hasMany(Channel::class); }
    public function transactions() { return $this->hasMany(Transaction::class); }
    public function subscriptions(){ return $this->hasMany(Subscription::class); }

    public function activeSubscription() {
        return $this->subscriptions()->where('status', 'active')
                    ->where('expires_at', '>', now())->latest()->first();
    }

    public function effectiveMode(): string {
        if ($this->mode === 'active') {
            if ($this->subscription_expires_at && $this->subscription_expires_at->isPast()) {
                $this->update(['mode' => 'sandbox', 'subscription_type' => null]);
                return 'sandbox';
            }
            return 'active';
        }
        return 'sandbox';
    }
}
