<?php

namespace App\Services;

use App\Models\Account;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Exception;

class TransactionService
{
    /**
     * Effectuer un dépôt sur un compte.
     */
    public function deposit(Account $account, float $amount, string $description = null)
    {
        return DB::transaction(function () use ($account, $amount, $description) {
            $account->increment('balance', $amount);

            return Transaction::create([
                'user_id' => auth()->id(),
                'destination_account_id' => $account->id,
                'amount' => $amount,
                'type' => 'deposit',
                'description' => $description ?? 'Dépôt d\'argent',
                'reference' => 'DEP-' . strtoupper(Str::random(10)),
                'status' => 'completed',
            ]);
        });
    }

    /**
     * Effectuer un retrait d'un compte.
     */
    public function withdraw(Account $account, float $amount, string $description = null)
    {
        if ($account->balance < $amount) {
            throw new Exception("Solde insuffisant.");
        }

        return DB::transaction(function () use ($account, $amount, $description) {
            $account->decrement('balance', $amount);

            return Transaction::create([
                'user_id' => auth()->id(),
                'source_account_id' => $account->id,
                'amount' => $amount,
                'type' => 'withdrawal',
                'description' => $description ?? 'Retrait d\'argent',
                'reference' => 'WIT-' . strtoupper(Str::random(10)),
                'status' => 'completed',
            ]);
        });
    }

    /**
     * Effectuer un virement entre deux comptes.
     */
    public function transfer(Account $source, Account $destination, float $amount, string $description = null)
    {
        if ($source->balance < $amount) {
            throw new Exception("Solde insuffisant pour le virement.");
        }

        return DB::transaction(function () use ($source, $destination, $amount, $description) {
            $source->decrement('balance', $amount);
            $destination->increment('balance', $amount);

            return Transaction::create([
                'user_id' => auth()->id(),
                'source_account_id' => $source->id,
                'destination_account_id' => $destination->id,
                'amount' => $amount,
                'type' => 'transfer',
                'description' => $description ?? 'Virement bancaire',
                'reference' => 'TRA-' . strtoupper(Str::random(10)),
                'status' => 'completed',
            ]);
        });
    }
}
