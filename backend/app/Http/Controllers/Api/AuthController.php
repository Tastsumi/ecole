<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/**
 * Ce contrôleur gère tout le cycle de vie de l'authentification (Inscription, Connexion, Déconnexion).
 */
class AuthController extends Controller
{
    /**
     * Crée un nouveau compte utilisateur.
     */
    public function register(Request $request)
    {
        // Validation stricte des données envoyées par le frontend
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users', // Email doit être unique en BDD
            'password' => 'required|string|min:8|confirmed', // Mot de passe confirmé (password_confirmation)
        ]);

        // Création de l'utilisateur
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password), // Toujours hacher les mots de passe !
            'role' => 'user', // Rôle client par défaut
        ]);

        // Création immédiate d'un token pour connecter l'utilisateur après l'inscription
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user,
        ]);
    }

    /**
     * Connecte un utilisateur existant.
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // Recherche de l'utilisateur
        $user = User::where('email', $request->email)->first();

        // Vérification de l'utilisateur et du hash de son mot de passe
        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants sont incorrects.'],
            ]);
        }

        // Création du token d'accès (Sanctum)
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user,
        ]);
    }

    /**
     * Déconnecte l'utilisateur en invalidant son token.
     */
    public function logout(Request $request)
    {
        // Supprime le token actuel de la base de données
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnecté avec succès.'
        ]);
    }

    /**
     * Retourne les détails de l'utilisateur connecté (pour le frontend).
     */
    public function me(Request $request)
    {
        return response()->json($request->user());
    }
}
