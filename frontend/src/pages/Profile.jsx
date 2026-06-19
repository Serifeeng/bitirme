import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Calendar, MessageSquare, Star, ShoppingBag, ChevronDown, ChevronUp, Clock, AlertCircle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { getAvatarColor, getInitials } from '../utils/avatarHelper';
import './Profile.css';

const Profile = () => {
  const { user, token, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('orders'); // orders, comments, ratings
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedOrders, setExpandedOrders] = useState({});

  useEffect(() => {
    if (!authLoading && !token) {
      navigate('/login');
      return;
    }

    if (token) {
      fetchProfileDetails();
    }
  }, [token, authLoading]);

  const fetchProfileDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/users/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setProfileData(data);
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
                      <span className="comment-date">{new Date(com.com_created_date).toLocaleDateString()}</span>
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
                      <span className="comment-date">{new Date(rate.rate_created_date).toLocaleDateString()}</span>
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
        </div>
      </div>
    </div>
  );
};

export default Profile;
