<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Ce contrôleur gère toutes les opérations liées aux comptes bancaires.
 */
class AccountController extends Controller
{
    /**
     * Liste tous les comptes de l'utilisateur connecté.
     * Si l'utilisateur est un administrateur, il voit tous les comptes de la plateforme.
     */
    public function index(Request $request)
    {
        // Vérification du rôle administrateur
        if ($request->user()->isAdmin()) {
            // Retourne tous les comptes avec les infos du propriétaire (user)
            return Account::with('user')->get();
        }

        // Pour un client normal, retourne uniquement ses propres comptes
        return $request->user()->accounts;
    }

    /**
     * Crée un nouveau compte bancaire pour l'utilisateur connecté.
     */
    public function store(Request $request)
    {
        // Validation : le type doit être soit 'checking' (courant) soit 'savings' (épargne)
        $request->validate([
            'type' => 'required|in:checking,savings',
        ]);

        // Création du compte dans la base de données
        $account = Account::create([
            'user_id' => $request->user()->id,
            // Génération d'un numéro de compte unique (format FR76 + 10 caractères aléatoires)
            'account_number' => 'FR76' . strtoupper(Str::random(10)),
            'balance' => 0.00, // Solde initial à 0.00
            'type' => $request->type,
            'status' => 'active', // Le compte est actif dès sa création
        ]);

        return response()->json($account, 201);
    }

    /**
     * Affiche les détails d'un compte spécifique.
     */
    public function show(Account $account)
    {
        // Vérifie si l'utilisateur a le droit de voir ce compte
        $this->authorizeAccess($account);

        // Retourne le compte avec les informations de l'utilisateur associé
        return $account->load('user');
    }

    /**
     * Fonction privée pour vérifier les permissions d'accès à un compte.
     * Seul le propriétaire ou un admin peut accéder aux détails.
     */
    private function authorizeAccess(Account $account)
    {
        if (auth()->user()->role !== 'admin' && $account->user_id !== auth()->id()) {
            abort(403, 'Accès non autorisé.');
        }
    }
}
