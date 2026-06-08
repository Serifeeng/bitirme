import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Auth.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ users_email: email, users_password: password })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        login(data.token, data.user);
        navigate('/'); // Redirect to home
      } else {
        setError(data.message || 'Giriş yapılamadı.');
      }
    } catch (err) {
      setError('Sunucu bağlantı hatası.');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Giriş Yap</h2>
        {error && <p className="auth-error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>E-posta</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Şifre</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary auth-btn">Giriş Yap</button>
        </form>
        <p className="auth-link">Hesabınız yok mu? <a href="/register">Kayıt Ol</a></p>
      </div>
    </div>
  );
};

export default Login;
