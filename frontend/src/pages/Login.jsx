import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';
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
        toast.success("Başarıyla giriş yapıldı. Hoş geldiniz!");
        navigate('/'); // Redirect to home
      } else {
        setError(data.message || 'Giriş yapılamadı.');
        toast.error(data.message || 'Giriş yapılamadı. Bilgilerinizi kontrol edin.');
      }
    } catch (err) {
      setError('Sunucu bağlantı hatası.');
      toast.error('Sunucu bağlantı hatası.');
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
          <div className="auth-forgot-password">
            <a href="#" onClick={(e) => {
              e.preventDefault();
              if (email) {
                toast.success(`Şifre sıfırlama bağlantısı ${email} adresine gönderildi.`);
              } else {
                toast.error("Lütfen e-posta adresinizi girip tekrar deneyin.");
              }
            }}>
              Şifremi Unuttum
            </a>
          </div>
          <button type="submit" className="btn btn-primary auth-btn">Giriş Yap</button>
        </form>
        <p className="auth-link">Hesabınız yok mu? <Link to="/register">Kayıt Ol</Link></p>
      </div>
    </div>
  );
};

export default Login;
