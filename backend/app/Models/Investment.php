<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Investment extends Model
{
    protected $fillable = [
        'buyer_id', 'beneficiary_id', 'package_id', 'package_name', 'amount', 'daily_roi_percent', 'capping_multiplier', 'status',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'daily_roi_percent' => 'decimal:2',
            'capping_multiplier' => 'decimal:2',
        ];
    }

    public function buyer()
    {
        return $this->belongsTo(User::class, 'buyer_id');
    }

    public function beneficiary()
    {
        return $this->belongsTo(User::class, 'beneficiary_id');
    }
}
