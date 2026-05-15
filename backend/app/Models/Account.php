<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Account extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'account_number',
        'balance',
        'type',
        'status',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function sourceTransactions()
    {
        return $this->hasMany(Transaction::class, 'source_account_id');
    }

    public function destinationTransactions()
    {
        return $this->hasMany(Transaction::class, 'destination_account_id');
    }
}
