import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await api.get('/transactions');
        setTransactions(response.data);
      } catch (err) {
        console.error('Erreur lors du chargement des transactions:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  const getTransactionLabel = (t) => {
    if (t.type === 'deposit') return 'Dépôt';
    if (t.type === 'withdrawal') return 'Retrait';
    if (t.type === 'transfer') {
      const isRecipient = t.destination_account?.user_id === user.id;
      return isRecipient ? 'Virement reçu' : 'Virement émis';
    }
    return t.type;
  };

  const isPositive = (t) => {
    if (t.type === 'deposit') return true;
    if (t.type === 'withdrawal') return false;
    if (t.type === 'transfer') {
      // Si je suis le destinataire
      return t.destination_account?.user_id === user.id;
    }
    return false;
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
      <div className="animate-fade">Chargement de vos opérations...</div>
    </div>
  );

  return (
    <div className="animate-fade" style={{ paddingTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Historique</h1>
          <p style={{ color: 'var(--text-muted)' }}>Liste de tous les mouvements sur vos comptes.</p>
        </div>
      </div>

      <div className="card" style={{ padding: '0' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Compte</th>
                <th>Type</th>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Montant</th>
                <th style={{ textAlign: 'center' }}>Réf.</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    Aucune opération trouvée.
                  </td>
                </tr>
              ) : (
                transactions.map(t => (
                  <tr key={t.id}>
                    <td>
                      <span style={{ fontSize: '0.9rem' }}>{new Date(t.created_at).toLocaleDateString('fr-FR')}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.85rem' }}>{t.source_account?.account_number || t.destination_account?.account_number}</span>
                    </td>
                    <td>
                      <span className={`badge badge-${isPositive(t) ? 'success' : 'danger'}`}>
                        {getTransactionLabel(t)}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      {t.description}
                    </td>
                    <td style={{ 
                      textAlign: 'right', 
                      fontWeight: '700', 
                      color: isPositive(t) ? 'var(--success)' : 'var(--danger)',
                    }}>
                      {isPositive(t) ? '+' : '-'}{parseFloat(t.amount).toLocaleString('fr-FR')} €
                    </td>
                    <td style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {t.reference}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
