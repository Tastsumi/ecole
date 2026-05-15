<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Transaction;
use App\Services\TransactionService;
use Illuminate\Http\Request;
use Exception;

/**
 * Ce contrôleur gère les requêtes HTTP pour les opérations financières (dépôt, retrait, virement).
 */
class TransactionController extends Controller
{
    protected $transactionService;

    /**
     * Injection du service de transaction pour déléguer la logique métier complexe.
     */
    public function __construct(TransactionService $transactionService)
    {
        $this->transactionService = $transactionService;
    }

    /**
     * Liste l'historique des transactions.
     * Les admins voient tout, les clients voient leurs propres mouvements.
     */
    public function index(Request $request)
    {
        if ($request->user()->isAdmin()) {
            return Transaction::with(['user', 'sourceAccount', 'destinationAccount'])->latest()->get();
        }

        // Un client voit les transactions où il est l'initiateur OU le destinataire d'un virement
        return Transaction::where('user_id', $request->user()->id)
            ->orWhereHas('destinationAccount', function ($query) use ($request) {
                $query->where('user_id', $request->user()->id);
            })
            ->with(['sourceAccount', 'destinationAccount'])
            ->latest()
            ->get();
    }

    /**
     * Route pour effectuer un dépôt d'argent.
     */
    public function deposit(Request $request)
    {
        $request->validate([
            'account_id' => 'required|exists:accounts,id',
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string|max:255',
        ]);

        $account = Account::findOrFail($request->account_id);
        // Vérifie que l'utilisateur possède bien ce compte
        $this->authorizeAccount($account);

        try {
            // Appelle la logique métier dans le service
            $transaction = $this->transactionService->deposit($account, $request->amount, $request->description);
            return response()->json($transaction, 201);
        } catch (Exception $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }

    /**
     * Route pour effectuer un retrait d'argent.
     */
    public function withdraw(Request $request)
    {
        $request->validate([
            'account_id' => 'required|exists:accounts,id',
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string|max:255',
        ]);

        $account = Account::findOrFail($request->account_id);
        $this->authorizeAccount($account);

        try {
            $transaction = $this->transactionService->withdraw($account, $request->amount, $request->description);
            return response()->json($transaction, 201);
        } catch (Exception $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }

    /**
     * Route pour effectuer un virement entre deux comptes.
     */
    public function transfer(Request $request)
    {
        $request->validate([
            'source_account_id' => 'required|exists:accounts,id',
            'destination_account_number' => 'required|string',
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string|max:255',
        ]);

        $sourceAccount = Account::findOrFail($request->source_account_id);
        // Recherche du compte destinataire par son numéro unique (ex: FR76...)
        $destinationAccount = Account::where('account_number', $request->destination_account_number)->first();

        if (!$destinationAccount) {
            return response()->json(['error' => 'Compte destinataire introuvable.'], 404);
        }

        // Empêche de se faire un virement à soi-même sur le même compte
        if ($sourceAccount->id === $destinationAccount->id) {
            return response()->json(['error' => 'Impossible d\'effectuer un virement sur le même compte.'], 400);
        }

        $this->authorizeAccount($sourceAccount);

        try {
            $transaction = $this->transactionService->transfer($sourceAccount, $destinationAccount, $request->amount, $request->description);
            return response()->json($transaction, 201);
        } catch (Exception $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }

    /**
     * Vérifie si l'utilisateur connecté est autorisé à faire une opération sur ce compte.
     */
    private function authorizeAccount(Account $account)
    {
        if (auth()->user()->role !== 'admin' && $account->user_id !== auth()->id()) {
            abort(403, 'Accès non autorisé à ce compte.');
        }
    }
}
