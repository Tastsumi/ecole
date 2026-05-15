import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';

const Dashboard = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/accounts');
      setAccounts(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="container" style={{ paddingTop: '2rem' }}>Chargement de vos comptes...</div>;

  return (
    <div className="animate-fade" style={{ paddingTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Bonjour, {user?.name}</h1>
          <p style={{ color: 'var(--text-muted)' }}>Voici l'état de vos comptes aujourd'hui.</p>
        </div>
        <Link to="/new-account" className="btn btn-primary">
          Ouvrir un nouveau compte
        </Link>
      </div>

      <div className="stat-grid">
        {accounts.map(acc => (
          <div key={acc.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span className="badge badge-primary">{acc.type === 'checking' ? 'Courant' : 'Épargne'}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{acc.account_number}</span>
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Solde disponible</p>
              <h2 style={{ fontSize: '2rem', fontWeight: '800' }}>{parseFloat(acc.balance).toLocaleString('fr-FR')} €</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/operation/deposit" className="btn btn-outline" style={{ flex: 1, fontSize: '0.8rem' }}>Déposer</Link>
              <Link to="/operation/withdraw" className="btn btn-outline" style={{ flex: 1, fontSize: '0.8rem' }}>Retirer</Link>
              <Link to="/operation/transfer" className="btn btn-outline" style={{ flex: 1, fontSize: '0.8rem' }}>Virement</Link>
            </div>
          </div>
        ))}

        {accounts.length === 0 && (
          <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem' }}>
            <p style={{ marginBottom: '1.5rem' }}>Vous n'avez pas encore de compte bancaire.</p>
            <Link to="/new-account" className="btn btn-primary">Créer mon premier compte</Link>
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3>Dernières opérations</h3>
          <Link to="/transactions" style={{ fontSize: '0.9rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Voir tout</Link>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Consultez l'historique complet dans l'onglet dédié pour plus de détails.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
