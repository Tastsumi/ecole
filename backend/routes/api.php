<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\TransactionController;
use Illuminate\Support\Facades\Route;

/**
 * ROUTES PUBLIQUES :
 * Ces routes sont accessibles sans être connecté.
 */
Route::post('/register', [AuthController::class, 'register']); // Inscription
Route::post('/login', [AuthController::class, 'login']);       // Connexion

/**
 * ROUTES PROTÉGÉES (Middleware Sanctum) :
 * L'utilisateur doit obligatoirement être connecté avec un jeton valide
 * pour accéder à ces fonctionnalités.
 */
Route::middleware('auth:sanctum')->group(function () {
    
    // AUTHENTIFICATION
    Route::post('/logout', [AuthController::class, 'logout']); // Déconnexion
    Route::get('/me', [AuthController::class, 'me']);           // Infos utilisateur connecté

    // GESTION DES COMPTES
    Route::get('/accounts', [AccountController::class, 'index']);      // Liste des comptes
    Route::post('/accounts', [AccountController::class, 'store']);     // Création de compte
    Route::get('/accounts/{account}', [AccountController::class, 'show']); // Détails d'un compte

    // OPÉRATIONS FINANCIÈRES
    Route::get('/transactions', [TransactionController::class, 'index']);      // Historique
    Route::post('/transactions/deposit', [TransactionController::class, 'deposit']);   // Faire un dépôt
    Route::post('/transactions/withdraw', [TransactionController::class, 'withdraw']); // Faire un retrait
    Route::post('/transactions/transfer', [TransactionController::class, 'transfer']); // Faire un virement

});
