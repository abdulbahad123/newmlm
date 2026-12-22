<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class IncomeLog extends Model
{
    protected $fillable = [
        'user_id', 'source_user_id', 'type', 'amount', 'remark',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function sourceUser()
    {
        return $this->belongsTo(User::class, 'source_user_id');
    }
}
