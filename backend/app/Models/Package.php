<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Package extends Model
{
    protected $fillable = [
        'name', 'min_amount', 'max_amount', 'daily_roi_percent', 'direct_bonus_percent', 'capping_multiplier', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'min_amount' => 'decimal:2',
            'max_amount' => 'decimal:2',
            'daily_roi_percent' => 'decimal:2',
            'direct_bonus_percent' => 'decimal:2',
            'capping_multiplier' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }
}
