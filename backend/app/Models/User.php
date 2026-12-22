<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'uid',
        'username',
        'first_name',
        'last_name',
        'email',
        'mobile',
        'password',
        'role',
        'sponsor_id',
        'wallet_address',
        'status',
        'package_value',
        'main_wallet',
        'fund_wallet',
        'roi_income',
        'direct_income',
        'tour_reward',
        'capping_limit',
        'capping_earned',
        'activated_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'activated_at' => 'datetime',
            'password' => 'hashed',
            'package_value' => 'decimal:2',
            'main_wallet' => 'decimal:2',
            'fund_wallet' => 'decimal:2',
            'roi_income' => 'decimal:2',
            'direct_income' => 'decimal:2',
            'tour_reward' => 'decimal:2',
            'capping_limit' => 'decimal:2',
            'capping_earned' => 'decimal:2',
        ];
    }

    public function sponsor()
    {
        return $this->belongsTo(User::class, 'sponsor_id');
    }

    public function directs()
    {
        return $this->hasMany(User::class, 'sponsor_id');
    }

    public function cryptoWallets()
    {
        return $this->hasMany(CryptoWallet::class);
    }

    public function deposits()
    {
        return $this->hasMany(Deposit::class);
    }

    public function investments()
    {
        return $this->hasMany(Investment::class, 'beneficiary_id');
    }

    public function withdrawals()
    {
        return $this->hasMany(Withdrawal::class);
    }

    public function incomeLogs()
    {
        return $this->hasMany(IncomeLog::class);
    }

    public function supportTickets()
    {
        return $this->hasMany(SupportTicket::class);
    }
}
