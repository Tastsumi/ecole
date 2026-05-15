<?php

namespace App\Services;

use App\Models\Account;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Exception;

/**
 * Ce service centralise toute la logique métier des opérations financières.
 * L'utilisation d'un Service permet d'avoir un code réutilisable et testable.
 */
class TransactionService
{
    /**
     * Effectue un dépôt d'argent sur un compte.
     * Utilise une transaction de base de données (DB::transaction) pour garantir
     * que si une erreur survient, aucun changement n'est enregistré.
     */
    public function deposit(Account $account, float $amount, string $description = null)
    {
        return DB::transaction(function () use ($account, $amount, $description) {
            // Mise à jour du solde du compte
            $account->increment('balance', $amount);

            // Création de l'enregistrement de la transaction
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
     * Effectue un retrait d'argent d'un compte.
     * Lance une exception si le solde est insuffisant.
     */
    public function withdraw(Account $account, float $amount, string $description = null)
    {
        // Vérification du solde avant l'opération
        if ($account->balance < $amount) {
            throw new Exception("Solde insuffisant.");
        }

        return DB::transaction(function () use ($account, $amount, $description) {
            // Diminution du solde
            $account->decrement('balance', $amount);

            // Enregistrement du mouvement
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
     * Effectue un virement entre deux comptes.
     * C'est une opération critique qui nécessite de mettre à jour deux comptes à la fois.
     */
    public function transfer(Account $source, Account $destination, float $amount, string $description = null)
    {
        // Vérification indispensable du solde expéditeur
        if ($source->balance < $amount) {
            throw new Exception("Solde insuffisant pour le virement.");
        }

        return DB::transaction(function () use ($source, $destination, $amount, $description) {
            // 1. Débiter le compte source
            $source->decrement('balance', $amount);
            // 2. Créditer le compte destination
            $destination->increment('balance', $amount);

            // 3. Créer une seule transaction qui lie les deux comptes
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
