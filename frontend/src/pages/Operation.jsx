import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

/**
 * Page permettant d'effectuer une opération financière (Dépôt, Retrait ou Virement).
 * Elle s'adapte dynamiquement en fonction du paramètre 'type' dans l'URL.
 */
const Operation = () => {
  const { type } = useParams(); // Récupère le type d'opération : deposit, withdraw ou transfer
  const navigate = useNavigate();
  
  // États pour gérer les données et l'affichage
  const [accounts, setAccounts] = useState([]); // Liste des comptes de l'utilisateur
  const [loading, setLoading] = useState(false); // État de chargement pendant la requête
  const [formData, setFormData] = useState({
    account_id: '',
    amount: '',
    description: '',
    destination_account_number: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' }); // Message de succès ou d'erreur

  // Au chargement de la page, on récupère les comptes de l'utilisateur
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await api.get('/accounts');
        setAccounts(response.data);
        // On sélectionne par défaut le premier compte de la liste
        if (response.data.length > 0) {
          setFormData(prev => ({ ...prev, account_id: response.data[0].id }));
        }
      } catch (err) {
        console.error('Erreur lors du chargement des comptes:', err);
      }
    };
    fetchAccounts();
  }, []);

  /**
   * Gère la soumission du formulaire d'opération.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      // Détermine l'URL API en fonction du type d'opération
      const endpoint = `/transactions/${type}`;
      
      // Prépare les données à envoyer au serveur
      const payload = { 
        account_id: parseInt(formData.account_id),
        amount: parseFloat(formData.amount),
        description: formData.description
      };
      
      // Si c'est un virement, on ajoute les informations spécifiques
      if (type === 'transfer') {
        payload.source_account_id = payload.account_id;
        payload.destination_account_number = formData.destination_account_number;
      }

      // Envoi de la requête au backend
      await api.post(endpoint, payload);
      
      setMessage({ text: 'Opération réussie !', type: 'success' });
      
      // Redirection vers le tableau de bord après 2 secondes de succès
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      // Gestion des erreurs renvoyées par le backend (ex: solde insuffisant)
      const errorMsg = err.response?.data?.error || err.response?.data?.message || 'Une erreur est survenue lors de l\'opération.';
      setMessage({ text: errorMsg, type: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  // Titres dynamiques selon l'opération
  const titleMap = {
    deposit: 'Déposer de l\'argent',
    withdraw: 'Retirer de l\'argent',
    transfer: 'Faire un virement'
  };

  // Si l'utilisateur n'a pas encore de compte bancaire
  if (accounts.length === 0) {
    return (
      <div className="card">
        <p>Vous devez d'abord créer un compte bancaire pour effectuer des opérations.</p>
        <button onClick={() => navigate('/new-account')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Ouvrir un compte
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="card animate-fade">
        <h2 style={{ marginBottom: '1.5rem' }}>{titleMap[type]}</h2>

        {/* Affichage des messages d'alerte */}
        {message.text && (
          <div className={`badge badge-${message.type}`} style={{ display: 'block', padding: '1rem', marginBottom: '1.5rem', textAlign: 'center' }}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Sélection du compte pour l'opération */}
          <div className="input-group">
            <label>Compte à débiter</label>
            <select 
              value={formData.account_id} 
              onChange={(e) => setFormData({...formData, account_id: e.target.value})}
              required
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.type === 'checking' ? 'Compte Courant' : 'Livret Épargne'} - {acc.account_number} ({parseFloat(acc.balance).toLocaleString()} €)
                </option>
              ))}
            </select>
          </div>

          {/* Champ spécifique pour le virement (compte destinataire) */}
          {type === 'transfer' && (
            <div className="input-group">
              <label>Numéro de compte (IBAN) du destinataire</label>
              <input 
                type="text" 
                placeholder="Ex: FR76..."
                value={formData.destination_account_number} 
                onChange={(e) => setFormData({...formData, destination_account_number: e.target.value})}
                required
              />
            </div>
          )}

          {/* Champ pour le montant */}
          <div className="input-group">
            <label>Montant (€)</label>
            <input 
              type="number" 
              step="0.01" 
              min="0.01"
              value={formData.amount} 
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
              required
            />
          </div>

          {/* Champ optionnel pour la description */}
          <div className="input-group">
            <label>Description (optionnel)</label>
            <input 
              type="text" 
              placeholder="Ex: Courses, Loyer, Cadeau..."
              value={formData.description} 
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          {/* Boutons d'action */}
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
              {loading ? 'Traitement...' : 'Valider l\'opération'}
            </button>
            <button type="button" onClick={() => navigate('/dashboard')} className="btn" style={{ flex: 1, border: '1px solid var(--border)' }}>
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Operation;
