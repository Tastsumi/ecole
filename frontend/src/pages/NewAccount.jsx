import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const NewAccount = () => {
  const [type, setType] = useState('checking');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/accounts', { type });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <div className="card animate-fade">
        <h3 style={{ marginBottom: '1.5rem' }}>Ouvrir un nouveau compte</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          Choisissez le type de compte que vous souhaitez ouvrir aujourd'hui.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Type de compte</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="checking">Compte Courant (Usage quotidien)</option>
              <option value="savings">Livret d'Épargne (Taux 3%)</option>
            </select>
          </div>

          <div style={{ padding: '1rem', background: 'var(--bg-main)', borderRadius: '8px', marginBottom: '2rem' }}>
            <h5 style={{ marginBottom: '0.5rem' }}>Détails du compte {type === 'checking' ? 'Courant' : 'Épargne'}</h5>
            <ul style={{ fontSize: '0.875rem', paddingLeft: '1.25rem', color: 'var(--text-muted)' }}>
              <li>Gestion 100% en ligne</li>
              <li>{type === 'checking' ? 'Carte bancaire incluse' : 'Intérêts calculés par quinzaine'}</li>
              <li>Aucun frais d'ouverture</li>
            </ul>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Ouverture en cours...' : 'Ouvrir mon compte'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NewAccount;
