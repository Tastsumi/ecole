import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

const Operation = () => {
  const { type } = useParams(); // deposit, withdraw, transfer
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    account_id: '',
    amount: '',
    description: '',
    destination_account_number: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await api.get('/accounts');
        setAccounts(response.data);
        if (response.data.length > 0) {
          setFormData(prev => ({ ...prev, account_id: response.data[0].id }));
        }
      } catch (err) {
        console.error('Erreur lors du chargement des comptes:', err);
      }
    };
    fetchAccounts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    console.log(`Starting ${type} operation:`, formData);

    try {
      const endpoint = `/transactions/${type}`;
      const payload = { 
        account_id: parseInt(formData.account_id),
        amount: parseFloat(formData.amount),
        description: formData.description
      };
      
      if (type === 'transfer') {
        payload.source_account_id = payload.account_id;
        payload.destination_account_number = formData.destination_account_number;
      }

      const response = await api.post(endpoint, payload);
      console.log(`${type} success:`, response.data);
      
      setMessage({ text: 'Opération réussie !', type: 'success' });
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      console.error(`${type} error:`, err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || 'Une erreur est survenue lors de l\'opération.';
      setMessage({ text: errorMsg, type: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  const titleMap = {
    deposit: 'Déposer de l\'argent',
    withdraw: 'Retirer de l\'argent',
    transfer: 'Faire un virement'
  };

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

        {message.text && (
          <div className={`badge badge-${message.type}`} style={{ display: 'block', padding: '1rem', marginBottom: '1.5rem', textAlign: 'center' }}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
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

          <div className="input-group">
            <label>Description (optionnel)</label>
            <input 
              type="text" 
              placeholder="Ex: Courses, Loyer, Cadeau..."
              value={formData.description} 
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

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
