import React, { createContext, useState, useContext, useEffect } from 'react';
import api from './api';

/**
 * Création du contexte d'authentification.
 * Ce contexte permet de partager les informations de l'utilisateur et les fonctions
 * de connexion/déconnexion dans toute l'application.
 */
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Stocke les infos de l'utilisateur (nom, email, rôle)
  const [loading, setLoading] = useState(true); // Gère l'état de chargement initial au démarrage

  // Effet exécuté une seule fois au chargement de l'application
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Si un jeton est présent, on tente de récupérer les infos de l'utilisateur
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  /**
   * Récupère les informations de l'utilisateur depuis le serveur.
   */
  const fetchUser = async () => {
    try {
      const response = await api.get('/me');
      setUser(response.data);
    } catch (error) {
      // Si le token est invalide ou expiré, on le nettoie
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fonction de connexion.
   */
  const login = async (email, password) => {
    const response = await api.post('/login', { email, password });
    const { access_token, user } = response.data;
    
    // Sauvegarde du jeton dans le navigateur
    localStorage.setItem('token', access_token);
    // Mise à jour de l'état global
    setUser(user);
    return user;
  };

  /**
   * Fonction d'inscription.
   */
  const register = async (name, email, password, password_confirmation) => {
    const response = await api.post('/register', { name, email, password, password_confirmation });
    const { access_token, user } = response.data;
    
    localStorage.setItem('token', access_token);
    setUser(user);
    return user;
  };

  /**
   * Fonction de déconnexion.
   */
  const logout = async () => {
    try {
      // Informe le serveur de la déconnexion
      await api.post('/logout');
    } finally {
      // Nettoyage local quoi qu'il arrive
      localStorage.removeItem('token');
      setUser(null);
    }
  };

  // Fournit les valeurs à tous les composants enfants
  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook personnalisé pour utiliser facilement le contexte d'authentification.
 */
export const useAuth = () => useContext(AuthContext);
