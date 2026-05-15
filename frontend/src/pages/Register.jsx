import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    setError('');
    setIsSubmitting(true);
    
    console.log('Sending registration data:', formData);
    
    if (formData.password !== formData.password_confirmation) {
      setIsSubmitting(false);
      return setError('Les mots de passe ne correspondent pas.');
    }
    
    try {
      const user = await register(formData.name, formData.email, formData.password, formData.password_confirmation);
      console.log('Registration success:', user);
      navigate('/dashboard');
    } catch (err) {
      console.error('Registration error:', err);
      if (err.response?.data?.errors) {
        const firstError = Object.values(err.response.data.errors)[0][0];
        setError(firstError);
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Erreur de connexion au serveur. Vérifiez que "php artisan serve" tourne bien.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 style={{ marginBottom: '0.5rem', textAlign: 'center' }}>Inscription</h1>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '2rem' }}>Rejoignez la banque de demain</p>
        
        {error && (
          <div style={{ 
            background: 'rgba(239, 68, 68, 0.1)', 
            color: 'var(--danger)', 
            padding: '0.75rem', 
            borderRadius: '8px', 
            marginBottom: '1rem', 
            fontSize: '0.875rem',
            textAlign: 'center',
            border: '1px solid var(--danger)'
          }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Nom complet</label>
            <input 
              type="text" 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
              required 
              disabled={isSubmitting}
            />
          </div>
          <div className="input-group">
            <label>Email</label>
            <input 
              type="email" 
              value={formData.email} 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              required 
              disabled={isSubmitting}
            />
          </div>
          <div className="input-group">
            <label>Mot de passe (min. 8 caractères)</label>
            <input 
              type="password" 
              value={formData.password} 
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
              required 
              minLength="8"
              disabled={isSubmitting}
            />
          </div>
          <div className="input-group">
            <label>Confirmer le mot de passe</label>
            <input 
              type="password" 
              value={formData.password_confirmation} 
              onChange={(e) => setFormData({...formData, password_confirmation: e.target.value})} 
              required 
              disabled={isSubmitting}
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1rem' }} 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Traitement en cours...' : 'Créer un compte'}
          </button>
        </form>
        
        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
          Déjà un compte ? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>Se connecter</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
