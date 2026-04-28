<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ApiKey extends Model {
    protected $fillable = ['user_id', 'key_name', 'public_key', 'secret_key_hash', 'is_active', 'last_used_at'];
    protected function casts(): array {
        return ['is_active' => 'boolean', 'last_used_at' => 'datetime'];
    }
    public function user() { return $this->belongsTo(User::class); }
}
