<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Withdrawal extends Model
{
    protected $fillable = [
        'user_id', 'wallet_source', 'amount_inr', 'fee_inr', 'net_inr', 'amount_usdt',
        'destination_address', 'network', 'tx_hash', 'is_test_payout', 'status', 'admin_remark', 'reviewed_by', 'reviewed_at',
    ];

    protected function casts(): array
    {
        return [
            'amount_inr' => 'decimal:2',
            'fee_inr' => 'decimal:2',
            'net_inr' => 'decimal:2',
            'amount_usdt' => 'decimal:6',
            'is_test_payout' => 'boolean',
            'reviewed_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
