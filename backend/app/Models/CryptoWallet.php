<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CryptoWallet extends Model
{
    protected $fillable = [
        'user_id', 'label', 'address', 'network', 'usdt_balance', 'bnb_balance', 'is_connected', 'is_sandbox',
    ];

    protected function casts(): array
    {
        return [
            'usdt_balance' => 'decimal:6',
            'bnb_balance' => 'decimal:6',
            'is_connected' => 'boolean',
            'is_sandbox' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
