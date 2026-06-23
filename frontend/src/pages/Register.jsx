import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import './Auth.css';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (password.length < 6) {
      const msg = 'Şifre en az 6 karakter olmalıdır.';
      setError(msg);
      toast.error(msg);
      return;
    }
    if (password !== confirmPassword) {
      const msg = 'Şifreler eşleşmiyor.';
      setError(msg);
      toast.error(msg);
      return;
    }

    try {
      const res = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ users_name: name, users_email: email, users_password: password })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
        toast.success("Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz...");
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setError(data.message || 'Kayıt olunamadı.');
        toast.error(data.message || 'Kayıt olunamadı. Lütfen tekrar deneyin.');
      }
    } catch (err) {
      setError('Sunucu bağlantı hatası.');
      toast.error('Sunucu bağlantı hatası.');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Kayıt Ol</h2>
        {error && <p className="auth-error">{error}</p>}
        {success && <p className="auth-success">Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz...</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Ad Soyad</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>E-posta</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Şifre</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="En az 6 karakter" />
          </div>
          <div className="form-group">
            <label>Şifre Tekrar</label>
            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required placeholder="Şifrenizi tekrar girin" />
          </div>
          <button type="submit" className="btn btn-primary auth-btn">Kayıt Ol</button>
        </form>
        <p className="auth-link">Zaten hesabınız var mı? <Link to="/login">Giriş Yap</Link></p>
      </div>
    </div>
  );
};

export default Register;
