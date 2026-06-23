import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Calendar, MessageSquare, Star, ShoppingBag, ChevronDown, ChevronUp, Clock, AlertCircle, Settings, Lock, Trash2, Save } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { getAvatarColor, getInitials } from '../utils/avatarHelper';
import ConfirmModal from '../components/ConfirmModal';
import toast from 'react-hot-toast';
import './Profile.css';

const Profile = () => {
  const { user, token, loading: authLoading, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('orders'); // orders, comments, ratings, settings
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedOrders, setExpandedOrders] = useState({});

  // ── Profil düzenleme formu
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  // ── Şifre değiştirme formu
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPassword2, setNewPassword2] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  // ── Onay modalı
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  const openConfirm = (title, message, onConfirm) => {
    setConfirmModal({ isOpen: true, title, message, onConfirm });
  };

  const closeConfirm = () => {
    setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null });
  };

  useEffect(() => {
    if (!authLoading && !token) {
      navigate('/login');
      return;
    }
    if (token) {
      fetchProfileDetails();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, authLoading]);


  const fetchProfileDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/users/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setProfileData(data);
        setEditName(data.user.name || '');
        setEditEmail(data.user.email || '');
      } else {
        throw new Error('Profil bilgileri alınamadı.');
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleOrderExpand = (orderId) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  // ── Profil bilgilerini güncelle
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim()) {
      toast.error('İsim ve e-posta boş bırakılamaz.');
      return;
    }
    setEditSaving(true);
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ users_name: editName, users_email: editEmail })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success('Profil bilgileri güncellendi!');
        // Bağlamı ve profil verisini güncelle
        setProfileData(prev => ({ ...prev, user: { ...prev.user, name: data.user.name, email: data.user.email } }));
        // AuthContext'teki user nesnesini de güncelle
        login(token, { ...user, name: data.user.name, email: data.user.email });
      } else {
        toast.error(data.message || 'Güncelleme başarısız.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Bir hata oluştu.');
    } finally {
      setEditSaving(false);
    }
  };

  // ── Şifre değiştir
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !newPassword2) {
      toast.error('Tüm şifre alanlarını doldurun.');
      return;
    }
    if (newPassword !== newPassword2) {
      toast.error('Yeni şifreler eşleşmiyor.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Yeni şifre en az 6 karakter olmalıdır.');
      return;
    }
    setPwSaving(true);
    try {
      const res = await fetch('/api/users/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ old_password: oldPassword, new_password: newPassword })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success('Şifre başarıyla değiştirildi!');
        setOldPassword('');
        setNewPassword('');
        setNewPassword2('');
      } else {
        toast.error(data.message || 'Şifre değiştirilemedi.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Bir hata oluştu.');
    } finally {
      setPwSaving(false);
    }
  };

  // ── Yorum sil (profil sayfasından)
  const handleDeleteComment = (comId) => {
    openConfirm(
      'Yorumu Sil',
      'Bu yorumu silmek istediğinize emin misiniz? Bu işlem geri alınamaz.',
      async () => {
        closeConfirm();
        try {
          const res = await fetch(`/api/comments/${comId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            setProfileData(prev => ({
              ...prev,
              comments: prev.comments.filter(c => c.com_id !== comId)
            }));
            toast.success('Yorum başarıyla silindi.');
          } else {
            const data = await res.json();
            toast.error(data.message || 'Yorum silinemedi.');
          }
        } catch (err) {
          console.error(err);
          toast.error('Bir hata oluştu.');
        }
      }
    );
  };

  // ── Puanlama sil (profil sayfasından)
  const handleDeleteRating = (rateId) => {
    openConfirm(
      'Puanlamayı Sil',
      'Bu puanlamayı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.',
      async () => {
        closeConfirm();
        try {
          const res = await fetch(`/api/ratings/${rateId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            setProfileData(prev => ({
              ...prev,
              ratings: prev.ratings.filter(r => r.rate_id !== rateId)
            }));
            toast.success('Puanlama başarıyla silindi.');
          } else {
            const data = await res.json();
            toast.error(data.message || 'Puanlama silinemedi.');
          }
        } catch (err) {
          console.error(err);
          toast.error('Bir hata oluştu.');
        }
      }
    );
  };

  if (authLoading || loading) {
    return <div className="profile-loading-state">Profil bilgileri yükleniyor...</div>;
  }

  if (error) {
    return (
      <div className="profile-error-container">
        <AlertCircle size={48} className="error-icon" />
        <h2>Hata Oluştu</h2>
        <p>{error}</p>
        <button onClick={fetchProfileDetails} className="btn btn-primary">
          Tekrar Dene
        </button>
      </div>
    );
  }

  if (!profileData) {
    return <div className="profile-loading-state">Kullanıcı bulunamadı.</div>;
  }

  const { comments = [], ratings = [], orders = [], user: userInfo } = profileData;

  const getStatusClass = (status) => {
    switch (status) {
      case 'Sipariş Onaylandı': return 'status-completed';
      case 'Hazırlanıyor': return 'status-preparing';
      case 'Yolda': return 'status-shipping';
      case 'Tamamlandı': return 'status-completed';
      case 'İptal Edildi': return 'status-cancelled';
      default: return 'status-default';
    }
  };

  return (
    <div className="profile-page-container">
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText="Sil"
        cancelText="İptal"
        onConfirm={confirmModal.onConfirm}
        onCancel={closeConfirm}
        variant="danger"
      />
      {/* Profile Sidebar */}
      <div className="profile-sidebar">
        <div className="profile-card">
          <div className="profile-avatar" style={{ backgroundColor: getAvatarColor(userInfo.name) }}>
            {getInitials(userInfo.name)}
          </div>
          <h2>{userInfo.name}</h2>
          <div className="profile-details">
            <div className="detail-item">
              <Mail size={16} />
              <span>{userInfo.email}</span>
            </div>
            <div className="detail-item">
              <Calendar size={16} />
              <span>
                Katılım: {new Date(userInfo.created_date || userInfo.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Main Content */}
      <div className="profile-main-content">
        {/* Navigation Tabs */}
        <div className="profile-tabs">
          <button
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingBag size={18} />
            Siparişlerim ({orders.length})
          </button>

          <button
            className={`tab-btn ${activeTab === 'comments' ? 'active' : ''}`}
            onClick={() => setActiveTab('comments')}
          >
            <MessageSquare size={18} />
            Yorumlarım ({comments.length})
          </button>

          <button
            className={`tab-btn ${activeTab === 'ratings' ? 'active' : ''}`}
            onClick={() => setActiveTab('ratings')}
          >
            <Star size={18} />
            Puanlamalarım ({ratings.length})
          </button>

          <button
            className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={18} />
            Ayarlar
          </button>
        </div>

        {/* Tab Contents */}
        <div className="tab-content-panel">
          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="orders-list">
              {orders.length > 0 ? (
                orders.map(order => (
                  <div key={order.order_id} className="order-history-card">
                    <div
                      className="order-card-header"
                      onClick={() => toggleOrderExpand(order.order_id)}
                    >
                      <div className="order-main-info">
                        <h3>{order.cafe_name}</h3>
                        <span className="order-date">
                          {new Date(order.order_created_date).toLocaleString('tr-TR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>

                      <div className="order-meta-info">
                        <span className={`status-badge ${getStatusClass(order.status)}`}>
                          <Clock size={12} style={{ marginRight: '4px' }} />
                          {order.status}
                        </span>
                        <strong className="order-price">{Number(order.total_price).toFixed(2)} TL</strong>
                        <button className="expand-btn">
                          {expandedOrders[order.order_id] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                      </div>
                    </div>

                    {expandedOrders[order.order_id] && (
                      <div className="order-card-details">
                        <hr />
                        <h4>Sipariş İçeriği</h4>
                        <div className="order-items-grid">
                          {order.items && order.items.map(item => (
                            <div key={item.item_id} className="order-item-row">
                              <span className="order-item-name">{item.pro_name}</span>
                              <span className="order-item-qty">x {item.quantity}</span>
                              <span className="order-item-price">{(Number(item.price) * item.quantity).toFixed(2)} TL</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="empty-tab-state">
                  <ShoppingBag size={48} />
                  <p>Henüz sipariş geçmişiniz bulunmuyor.</p>
                  <Link to="/cafes" className="btn btn-outline">
                    Kafeleri İncele ve Sipariş Ver
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* COMMENTS TAB */}
          {activeTab === 'comments' && (
            <div className="comments-tab-list">
              {comments.length > 0 ? (
                comments.map(com => (
                  <div key={com.com_id} className="profile-comment-card">
                    <div className="profile-comment-header">
                      <div>
                        <strong>{com.cafe_name}</strong>
                        {com.pro_name && <span className="item-target-tag">{com.pro_name}</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="comment-date">{new Date(com.com_created_date).toLocaleDateString()}</span>
                        <button
                          onClick={() => handleDeleteComment(com.com_id)}
                          title="Yorumu Sil"
                          style={{
                            background: 'none',
                            border: '1px solid #fca5a5',
                            cursor: 'pointer',
                            color: '#ef4444',
                            padding: '3px 10px',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                        >
                          <Trash2 size={13} /> Sil
                        </button>
                      </div>
                    </div>
                    <p className="comment-text">{com.com_text}</p>
                  </div>
                ))
              ) : (
                <div className="empty-tab-state">
                  <MessageSquare size={48} />
                  <p>Henüz yorum yapmamışsınız.</p>
                </div>
              )}
            </div>
          )}

          {/* RATINGS TAB */}
          {activeTab === 'ratings' && (
            <div className="ratings-tab-list">
              {ratings.length > 0 ? (
                ratings.map(rate => (
                  <div key={rate.rate_id} className="profile-rating-card">
                    <div className="profile-rating-header">
                      <div>
                        <strong>{rate.cafe_name}</strong>
                        {rate.pro_name && <span className="item-target-tag">{rate.pro_name}</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="comment-date">{new Date(rate.rate_created_date).toLocaleDateString()}</span>
                        <button
                          onClick={() => handleDeleteRating(rate.rate_id)}
                          title="Puanlamayı Sil"
                          style={{
                            background: 'none',
                            border: '1px solid #fca5a5',
                            cursor: 'pointer',
                            color: '#ef4444',
                            padding: '3px 10px',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                        >
                          <Trash2 size={13} /> Sil
                        </button>
                      </div>
                    </div>
                    <div className="profile-star-rating">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          size={18}
                          fill={star <= rate.rating ? "#f59e0b" : "none"}
                          color={star <= rate.rating ? "#f59e0b" : "#cbd5e1"}
                        />
                      ))}
                      <span style={{ marginLeft: '6px', fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>
                        {rate.rating}/5
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-tab-state">
                  <Star size={48} />
                  <p>Henüz puanlama yapmamışsınız.</p>
                </div>
              )}
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="settings-tab">

              {/* Profil Bilgileri Güncelleme */}
              <div className="settings-section">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', color: '#1e293b' }}>
                  <User size={20} /> Profil Bilgileri
                </h3>
                <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div className="form-group">
                    <label htmlFor="edit-name" style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151', fontSize: '0.9rem' }}>
                      Ad Soyad
                    </label>
                    <input
                      id="edit-name"
                      type="text"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      placeholder="Adınızı girin"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '0.95rem',
                        outline: 'none',
                        transition: 'border-color 0.2s',
                        boxSizing: 'border-box'
                      }}
                      onFocus={e => e.target.style.borderColor = '#b7d5ac'}
                      onBlur={e => e.target.style.borderColor = '#d1d5db'}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-email" style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151', fontSize: '0.9rem' }}>
                      E-posta
                    </label>
                    <input
                      id="edit-email"
                      type="email"
                      value={editEmail}
                      onChange={e => setEditEmail(e.target.value)}
                      placeholder="E-postanızı girin"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '0.95rem',
                        outline: 'none',
                        transition: 'border-color 0.2s',
                        boxSizing: 'border-box'
                      }}
                      onFocus={e => e.target.style.borderColor = '#b7d5ac'}
                      onBlur={e => e.target.style.borderColor = '#d1d5db'}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={editSaving}
                    className="btn btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', width: 'fit-content', padding: '10px 24px' }}
                  >
                    <Save size={16} />
                    {editSaving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                  </button>
                </form>
              </div>

              <hr style={{ margin: '30px 0', borderColor: '#f1f5f9' }} />

              {/* Şifre Değiştirme */}
              <div className="settings-section">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', color: '#1e293b' }}>
                  <Lock size={20} /> Şifre Değiştir
                </h3>
                <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {[
                    { id: 'old-password', label: 'Mevcut Şifre', value: oldPassword, setter: setOldPassword, placeholder: 'Mevcut şifreniz' },
                    { id: 'new-password', label: 'Yeni Şifre', value: newPassword, setter: setNewPassword, placeholder: 'En az 6 karakter' },
                    { id: 'new-password-2', label: 'Yeni Şifre (Tekrar)', value: newPassword2, setter: setNewPassword2, placeholder: 'Yeni şifrenizi tekrar girin' },
                  ].map(field => (
                    <div className="form-group" key={field.id}>
                      <label htmlFor={field.id} style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151', fontSize: '0.9rem' }}>
                        {field.label}
                      </label>
                      <input
                        id={field.id}
                        type="password"
                        value={field.value}
                        onChange={e => field.setter(e.target.value)}
                        placeholder={field.placeholder}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          fontSize: '0.95rem',
                          outline: 'none',
                          transition: 'border-color 0.2s',
                          boxSizing: 'border-box'
                        }}
                        onFocus={e => e.target.style.borderColor = '#b7d5ac'}
                        onBlur={e => e.target.style.borderColor = '#d1d5db'}
                      />
                    </div>
                  ))}
                  <button
                    type="submit"
                    disabled={pwSaving}
                    className="btn btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', width: 'fit-content', padding: '10px 24px' }}
                  >
                    <Lock size={16} />
                    {pwSaving ? 'Değiştiriliyor...' : 'Şifreyi Değiştir'}
                  </button>
                </form>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
