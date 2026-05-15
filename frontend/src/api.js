import axios from 'axios';

/**
 * Configuration de l'instance Axios pour les appels API.
 * Centraliser la configuration permet de changer l'URL de base facilement.
 */
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api', // URL du serveur Laravel
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

/**
 * INTERCEPTEUR DE REQUÊTE :
 * Avant chaque envoi de requête au serveur, ce code s'exécute.
 * Il permet d'ajouter automatiquement le jeton d'authentification (Bearer Token)
 * si l'utilisateur est connecté.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * INTERCEPTEUR DE RÉPONSE :
 * S'exécute après la réception d'une réponse du serveur.
 * Permet de gérer globalement les erreurs, comme la déconnexion automatique
 * si le jeton est expiré (Erreur 401).
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Si on reçoit une erreur 401, on nettoie le token local
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export default api;
