import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();

  const menuItems = [
    { name: 'Tableau de bord', path: '/dashboard', icon: '📊' },
    { name: 'Transactions', path: '/transactions', icon: '📝' },
    { name: 'Nouveau Compte', path: '/new-account', icon: '➕' },
    { name: 'Opérations', path: '/operation', icon: '💸' },
  ];

  if (user?.role === 'admin') {
    menuItems.push({ name: 'Admin', path: '/admin', icon: '🛡️' });
  }

  return (
    <aside className="sidebar">
      <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--primary)', fontWeight: '800' }}>EcoBank</h1>
      </div>
      <nav style={{ flex: 1 }}>
        <ul style={{ listStyle: 'none' }}>
          {menuItems.map((item) => (
            <li key={item.path} style={{ marginBottom: '0.5rem' }}>
              <Link
                to={item.path}
                className="btn"
                style={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  backgroundColor: location.pathname === item.path ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                  color: location.pathname === item.path ? 'var(--primary)' : 'var(--text-main)',
                }}
              >
                <span style={{ marginRight: '0.75rem' }}>{item.icon}</span>
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div style={{ padding: '1rem', background: 'var(--bg-main)', borderRadius: '8px', fontSize: '0.8rem' }}>
        <p style={{ color: 'var(--text-muted)' }}>Support 24/7</p>
        <p>01 23 45 67 89</p>
      </div>
    </aside>
  );
};

export default Sidebar;
