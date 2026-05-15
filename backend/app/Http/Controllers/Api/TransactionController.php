<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Transaction;
use App\Services\TransactionService;
use Illuminate\Http\Request;
use Exception;

class TransactionController extends Controller
{
    protected $transactionService;

    public function __construct(TransactionService $transactionService)
    {
        $this->transactionService = $transactionService;
    }

    public function index(Request $request)
    {
        if ($request->user()->isAdmin()) {
            return Transaction::with(['user', 'sourceAccount', 'destinationAccount'])->latest()->get();
        }

        return Transaction::where('user_id', $request->user()->id)
            ->orWhereHas('destinationAccount', function ($query) use ($request) {
                $query->where('user_id', $request->user()->id);
            })
            ->with(['sourceAccount', 'destinationAccount'])
            ->latest()
            ->get();
    }

    public function deposit(Request $request)
    {
        $request->validate([
            'account_id' => 'required|exists:accounts,id',
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string|max:255',
        ]);

        $account = Account::findOrFail($request->account_id);
        $this->authorizeAccount($account);

        try {
            $transaction = $this->transactionService->deposit($account, $request->amount, $request->description);
            return response()->json($transaction, 201);
        } catch (Exception $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }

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

    public function transfer(Request $request)
    {
        $request->validate([
            'source_account_id' => 'required|exists:accounts,id',
            'destination_account_number' => 'required|string',
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string|max:255',
        ]);

        $sourceAccount = Account::findOrFail($request->source_account_id);
        $destinationAccount = Account::where('account_number', $request->destination_account_number)->first();

        if (!$destinationAccount) {
            return response()->json(['error' => 'Compte destinataire introuvable.'], 404);
        }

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

    private function authorizeAccount(Account $account)
    {
        if (auth()->user()->role !== 'admin' && $account->user_id !== auth()->id()) {
            abort(403, 'Accès non autorisé à ce compte.');
        }
    }
}
