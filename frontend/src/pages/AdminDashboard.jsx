import React, { useState, useEffect } from 'react';
import api from '../api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ accounts: [], transactions: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [accRes, transRes] = await Promise.all([
        api.get('/accounts'),
        api.get('/transactions')
      ]);
      setStats({ accounts: accRes.data, transactions: transRes.data });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalDeposits = stats.accounts.reduce((acc, curr) => acc + parseFloat(curr.balance), 0);

  if (loading) return <div>Chargement de la console admin...</div>;

  return (
    <div>
      <div className="stat-grid">
        <div className="stat-card">
          <p style={{ color: 'var(--text-muted)' }}>Dépôts Totaux (Banque)</p>
          <h2 className="balance-value">{totalDeposits.toLocaleString('fr-FR')} €</h2>
        </div>
        <div className="stat-card">
          <p style={{ color: 'var(--text-muted)' }}>Total Comptes</p>
          <h2 className="balance-value">{stats.accounts.length}</h2>
        </div>
        <div className="stat-card">
          <p style={{ color: 'var(--text-muted)' }}>Total Transactions</p>
          <h2 className="balance-value">{stats.transactions.length}</h2>
        </div>
      </div>

      <div className="card">
        <h3>Toutes les Transactions</h3>
        <div className="table-container" style={{ marginTop: '1rem' }}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Utilisateur</th>
                <th>Type</th>
                <th>Montant</th>
                <th>Référence</th>
              </tr>
            </thead>
            <tbody>
              {stats.transactions.map(t => (
                <tr key={t.id}>
                  <td>{new Date(t.created_at).toLocaleString()}</td>
                  <td>{t.user?.name || 'Inconnu'}</td>
                  <td>{t.type}</td>
                  <td style={{ fontWeight: '700' }}>{parseFloat(t.amount).toLocaleString()} €</td>
                  <td>{t.reference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ marginTop: '2rem' }}>
        <h3>Liste des Comptes Clients</h3>
        <div className="table-container" style={{ marginTop: '1rem' }}>
          <table>
            <thead>
              <tr>
                <th>Propriétaire</th>
                <th>IBAN</th>
                <th>Type</th>
                <th>Solde</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {stats.accounts.map(a => (
                <tr key={a.id}>
                  <td>{a.user?.name} ({a.user?.email})</td>
                  <td style={{ fontSize: '0.8rem' }}>{a.account_number}</td>
                  <td>{a.type}</td>
                  <td style={{ fontWeight: '700' }}>{parseFloat(a.balance).toLocaleString()} €</td>
                  <td><span className="badge badge-success">{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
