import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="nav-logo">
          EcoBank
        </Link>
        
        <div className="nav-links">
          <Link to="/dashboard" className="nav-item">Tableau de bord</Link>
          <Link to="/transactions" className="nav-item">Historique</Link>
          <Link to="/operation/transfer" className="nav-item">Virement</Link>

          {user.role === 'admin' && (
            <Link to="/admin" className="nav-item" style={{ color: 'var(--primary)', fontWeight: '700' }}>Admin</Link>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem', borderLeft: '1px solid var(--border)', paddingLeft: '1.5rem' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{user.name}</span>
            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
