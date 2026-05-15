<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AccountController extends Controller
{
    public function index(Request $request)
    {
        // Admin sees all, users see their own
        if ($request->user()->isAdmin()) {
            return Account::with('user')->get();
        }

        return $request->user()->accounts;
    }

    public function store(Request $request)
    {
        $request->validate([
            'type' => 'required|in:checking,savings',
        ]);

        $account = Account::create([
            'user_id' => $request->user()->id,
            'account_number' => 'FR76' . strtoupper(Str::random(10)),
            'balance' => 0.00,
            'type' => $request->type,
            'status' => 'active',
        ]);

        return response()->json($account, 201);
    }

    public function show(Account $account)
    {
        $this->authorizeAccess($account);

        return $account->load('user');
    }

    private function authorizeAccess(Account $account)
    {
        if (auth()->user()->role !== 'admin' && $account->user_id !== auth()->id()) {
            abort(403, 'Accès non autorisé.');
        }
    }
}
