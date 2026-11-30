<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements MustVerifyEmail
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'status',
        'profile_picture',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    public function roles()
    {
        return $this->belongsToMany(Role::class, 'user_roles');
    }

    public function isProfileComplete(): bool
    {
        return ! empty($this->name) && ! empty($this->phone);
    }

    public function hasRole(string $role): bool
    {
        return $this->roles()->whereRaw('LOWER(name) = ?', [strtolower($role)])->exists();
    }

    /** A member must give their name and phone before booking or bidding. */
    public function needsProfile(): bool
    {
        return ! $this->isProfileComplete() && $this->hasRole('user');
    }

    /** The dashboard for this person's role. */
    public function homeUrl(): string
    {
        return $this->hasRole('admin') ? route('admin.dashboard') : route('user.dashboard');
    }

    /** Where to send this person when they have nowhere else to go. */
    public function redirectTo(): string
    {
        return $this->needsProfile() ? route('user.complete.profile') : $this->homeUrl();
    }

    protected static function booted()
    {
        static::created(function ($user) {
            $user->wallet()->create([
                'balance' => 0,
                'status' => 'ACTIVE',
            ]);
        });
    }

    public function getRoiByInvestment($investmentId)
    {
        $totalInvested = $this->investmentTransactions()
            ->where('investment_id', $investmentId)
            ->where('status', 'APPROVED')
            ->sum('amount');

        $totalProfit = WalletTransaction::where('user_id', $this->id)
            ->where('type', 'PROFIT')
            ->where('reference_type', 'property_financial')
            ->whereHas('propertyFinancial.investment', function ($q) use ($investmentId) {
                $q->where('id', $investmentId);
            })
            ->sum('amount');

        if ($totalInvested == 0) {
            return 0;
        }

        return ($totalProfit / $totalInvested) * 100;
    }

    public function wallet()
    {
        return $this->hasOne(Wallet::class);
    }

    public function bankAccounts()
    {
        return $this->hasMany(UserBankAccount::class);
    }

    public function withdrawals()
    {
        return $this->hasMany(Withdrawal::class);
    }
}
