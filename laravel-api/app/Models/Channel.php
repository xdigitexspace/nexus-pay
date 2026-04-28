<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Channel extends Model {
    protected $fillable = [
        'user_id', 'channel_type', 'channel_name',
        'account_number', 'account_name',
        'bank_name', 'bank_code',
        'is_default', 'is_active',
    ];
    protected function casts(): array {
        return ['is_default' => 'boolean', 'is_active' => 'boolean'];
    }
    public function user()         { return $this->belongsTo(User::class); }
    public function transactions() { return $this->hasMany(Transaction::class); }
}
