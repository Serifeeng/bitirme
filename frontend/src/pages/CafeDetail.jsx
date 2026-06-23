import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Phone, Clock, ArrowLeft, Star, MessageSquare, Globe, Plus, Minus, Trash2, ShoppingBag, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { getAvatarColor, getInitials } from '../utils/avatarHelper';
import PaymentModal from '../components/PaymentModal';
import ConfirmModal from '../components/ConfirmModal';
import toast from 'react-hot-toast';
import './CafeDetail.css';

// Kategori ve ürün adına göre görsel belirle
const getProductImage = (catId, proName) => {
  // Önce ürün adına göre eşleşme dene
  const nameLower = (proName || '').toLowerCase();
  if (nameLower.includes('cheesecake') || nameLower.includes('san sebastian')) return '/images/products/cheesecake.jpg';
  if (nameLower.includes('sandwich') || nameLower.includes('sandviç') || nameLower.includes('tost') || nameLower.includes('börek')) return '/images/products/sandwich.jpg';
  if (nameLower.includes('cold brew') || nameLower.includes('nitro') || nameLower.includes('iced') || nameLower.includes('frappé')) return '/images/products/cold_coffee.jpg';
  if (nameLower.includes('filtre') || nameLower.includes('v60') || nameLower.includes('aeropress') || nameLower.includes('syphon') || nameLower.includes('batch brew')) return '/images/products/filter_coffee.jpg';
  if (nameLower.includes('çay') || nameLower.includes('chai') || nameLower.includes('türk kahvesi') || nameLower.includes('matcha')) return '/images/products/tea.jpg';
  if (nameLower.includes('kek') || nameLower.includes('brownie') || nameLower.includes('tart') || nameLower.includes('sufle') || nameLower.includes('tiramisu') || nameLower.includes('magnolia') || nameLower.includes('granola') || nameLower.includes('vegan') || nameLower.includes('yulaf') || nameLower.includes('glutensiz') || nameLower.includes('chia')) return '/images/products/cake.jpg';
  // Kategori ID'sine göre fallback
  if (catId === 2) return '/images/products/cold_coffee.jpg';
  if (catId === 3) return '/images/products/filter_coffee.jpg';
  if (catId === 4) return '/images/products/cheesecake.jpg';
  if (catId === 5) return '/images/products/cake.jpg';
  if (catId === 6) return '/images/products/cake.jpg';
  if (catId === 7) return '/images/products/sandwich.jpg';
  if (catId === 8) return '/images/products/tea.jpg';
  // Default: espresso bazlı
  return '/images/products/coffee.jpg';
};

const CafeDetail = () => {
  const { id } = useParams();
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const cartRef = useRef(null);
  const [cafe, setCafe] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Sipariş Modu State'leri
  const [isOrderMode, setIsOrderMode] = useState(false);
  const [localCart, setLocalCart] = useState([]);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  // Yorumlar için state
  const [activeProduct, setActiveProduct] = useState(null); 
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [cafeRating, setCafeRating] = useState({ average_rating: 0, rating_count: 0 });

  // Onay modalı
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  const openConfirm = (title, message, onConfirm) => {
    setConfirmModal({ isOpen: true, title, message, onConfirm });
  };

  const closeConfirm = () => {
    setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null });
  };

  useEffect(() => {
    fetch(`/api/cafes/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        setCafe(data.cafe);
        if (data.products) {
          setProducts(data.products);
          // Artık varsayılan olarak bir ürün seçmiyoruz, kafe yorumlarını gösteriyoruz
          // setActiveProduct(data.products[0]); 
        }
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
      
    // Kafe puan özetini çek
    fetch(`/api/ratings/cafe/${id}/summary`)
      .then(res => res.json())
      .then(data => setCafeRating(data))
      .catch(err => console.error("Cafe rating fetch error:", err));
  }, [id]);

  useEffect(() => {
    const fetchUrl = activeProduct 
      ? `/api/comments/${activeProduct.pro_id}` 
      : `/api/comments/cafe/${id}`;

    fetch(fetchUrl)
      .then(res => res.json())
      .then(data => setComments(Array.isArray(data) ? data : []))
      .catch(err => console.error("Comments fetch error:", err));
  }, [activeProduct, id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    
    const hasComment = !!newComment.trim();
    const hasRating = newRating > 0;

    if (!hasComment && !hasRating) {
      toast.error('Lütfen bir yorum yazın veya bir puan seçin.');
      return;
    }

    setSubmitting(true);

    try {
      let comSuccess = true;
      let rateSuccess = true;

      // 1. Yorum varsa gönder
      if (hasComment) {
        const body = activeProduct 
          ? { pro_id: activeProduct.pro_id, com_text: newComment }
          : { cafe_id: id, com_text: newComment };

        const comRes = await fetch('/api/comments', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(body)
        });
        
        comSuccess = comRes.ok;
      }

      // 2. Puan varsa gönder
      if (hasRating) {
        const ratingBody = activeProduct
          ? { pro_id: activeProduct.pro_id, rating: newRating }
          : { cafe_id: id, rating: newRating };

        const rateRes = await fetch('/api/ratings', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(ratingBody)
        });
        
        rateSuccess = rateRes.ok;
      }

      if (comSuccess && rateSuccess) {
        // Yorumları tekrar çek
        const fetchUrl = activeProduct 
          ? `/api/comments/${activeProduct.pro_id}` 
          : `/api/comments/cafe/${id}`;
          
        const updatedComments = await fetch(fetchUrl).then(r => r.json());
        setComments(updatedComments);
        
        // Formu temizle
        setNewComment('');
        setNewRating(0); // Puanı sıfırla
        
        // Eğer kafe puanıysa veya ürün puanıysa özeti güncelle
        if (!activeProduct) {
          const updatedRating = await fetch(`/api/ratings/cafe/${id}/summary`).then(r => r.json());
          setCafeRating(updatedRating);
        } else {
          // Ürün listesini tekrar çekip güncel puanı yansıtmak iyi olur
          fetch(`/api/cafes/${id}`)
            .then(res => res.json())
            .then(data => {
              if (data.products) setProducts(data.products);
            });
        }
        
        toast.success('Değerlendirmeniz başarıyla kaydedildi!');
      } else {
        toast.error('İşlem gerçekleştirilirken bir hata oluştu.');
      }
    } catch (err) {
      console.error("Submit error:", err);
      toast.error('Bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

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
            setComments(prev => prev.filter(c => c.com_id !== comId));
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


  const handleAddToLocalCart = (product) => {
    setLocalCart(prev => {
      const existing = prev.find(item => item.pro_id === product.pro_id);
      if (existing) {
        return prev.map(item => item.pro_id === product.pro_id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      if (prev.length === 0) {
        setTimeout(() => {
          cartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };


  const handleUpdateLocalQty = (proId, qty) => {
    if (qty <= 0) {
      setLocalCart(prev => prev.filter(item => item.pro_id !== proId));
      return;
    }
    setLocalCart(prev => prev.map(item => item.pro_id === proId ? { ...item, quantity: qty } : item));
  };

  const handleRemoveFromLocalCart = (proId) => {
    setLocalCart(prev => prev.filter(item => item.pro_id !== proId));
  };

  const handleOpenPaymentModal = () => {
    if (localCart.length === 0) return;
    setIsPaymentModalOpen(true);
  };

  const handleConfirmPayment = async () => {
    if (localCart.length === 0) return;
    setSubmitting(true);
    try {
      const total_price = localCart.reduce((sum, item) => sum + Number(item.pro_price) * item.quantity, 0);
      const orderBody = {
        cafe_id: Number(id),
        total_price,
        items: localCart.map(item => ({
          pro_id: item.pro_id,
          quantity: item.quantity,
          price: Number(item.pro_price)
        }))
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderBody)
      });

      const data = await response.json();
      if (response.ok && data.success) {
        toast.success('Siparişiniz başarıyla alındı!');
        setLocalCart([]);
        setIsOrderMode(false);
        setIsPaymentModalOpen(false);
        navigate('/profile');
      } else {
        toast.error(data.error || 'Sipariş verilirken hata oluştu.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Sipariş iletilirken hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelOrder = () => {
    setLocalCart([]);
    setIsOrderMode(false);
  };

  if (loading) return <div className="loading-state">Detaylar yükleniyor...</div>;
  if (error) return <div className="error-state">Hata: {error}</div>;
  if (!cafe) return <div className="error-state">Kafe bulunamadı.</div>;

  return (
    <div className="cafe-detail-page">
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
      <Link to="/cafes" className="back-link"><ArrowLeft size={18} /> Tüm Kafeler</Link>
      
      <div className="cafe-detail-header">
        <div className="cafe-cover" style={{ backgroundColor: getAvatarColor(cafe.cafe_name) }}>
          {cafe.cafe_logo ? (
            <img 
              src={`/images/${cafe.cafe_logo}`} 
              alt={cafe.cafe_name} 
              className="cafe-cover-image"
              onError={(e) => {
                e.target.style.display = 'none';
                const fallback = e.target.parentElement.querySelector('.cafe-avatar-large');
                if (fallback) fallback.style.display = 'flex';
              }}
            />
          ) : null}
          <div 
            className="cafe-avatar-large"
            style={{ 
              backgroundColor: getAvatarColor(cafe.cafe_name),
              display: cafe.cafe_logo ? 'none' : 'flex' 
            }}
          >
            {getInitials(cafe.cafe_name)}
          </div>
        </div>
        <div className="cafe-main-info">
          <h1>{cafe.cafe_name}</h1>
          <div className="cafe-meta">
            <span><MapPin size={18} /> {cafe.cafe_adres || cafe.cafe_address || 'Adres belirtilmemiş'}</span>
            {cafe.cafe_telephone && <span><Phone size={18} /> {cafe.cafe_telephone}</span>}
            {cafe.working_hours && <span><Clock size={18} /> {cafe.working_hours}</span>}
            {cafe.cafe_website && (
              <span className="cafe-website">
                <Globe size={18} />
                <a href={cafe.cafe_website} target="_blank" rel="noopener noreferrer" className="cafe-website-url">
                  {cafe.cafe_website.replace('https://', '').replace('www.', '')}
                </a>
              </span>
            )}
          </div>
          <div className="cafe-stats" style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold', color: '#f59e0b' }}>
              <Star size={20} fill="#f59e0b" /> {cafeRating.average_rating || 'Puan yok'}
            </span>
            <span style={{ color: '#64748b' }}>({cafeRating.rating_count || 0} Değerlendirme)</span>
          </div>
        </div>
      </div>
      
      <div className="cafe-content">
        <div className="cafe-description">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
            <h2>Menü ve Ürünler</h2>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              {user && !activeProduct && (
                <button
                  className={`btn ${isOrderMode ? 'btn-secondary' : 'btn-primary'}`}
                  style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                  onClick={() => {
                    if (isOrderMode) {
                      handleCancelOrder();
                    } else {
                      setIsOrderMode(true);
                    }
                  }}
                >
                  {isOrderMode ? 'Sipariş Modundan Çık' : 'Sipariş Oluştur'}
                </button>
              )}
              {activeProduct && (
                <button 
                  className="btn btn-outline small-btn" 
                  onClick={() => setActiveProduct(null)}
                  style={{ fontSize: '12px' }}
                >
                  Kafe Yorumlarına Dön
                </button>
              )}
            </div>
          </div>
          <p style={{ marginBottom: '20px', color: '#666' }}>
            {activeProduct ? 'Seçili ürünün yorumlarını görüyorsunuz.' : 'Ürün seçerek o ürüne özel yorumları görebilirsiniz.'}
          </p>
          <div className="products-list">
            {products.length > 0 ? (
              products.map(product => (
                <div 
                  key={product.pro_id} 
                  className={`product-item ${activeProduct?.pro_id === product.pro_id ? 'active-product' : ''}`}
                  onClick={() => setActiveProduct(product)}
                >
                  <img 
                    src={getProductImage(product.cat_id, product.pro_name)}
                    alt={product.pro_name}
                    className="product-thumbnail"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <div className="product-main">
                    <span className="product-name">{product.pro_name}</span>
                    <div className="product-rating">
                      <Star size={14} fill={product.avg_rating ? "#f59e0b" : "none"} color={product.avg_rating ? "#f59e0b" : "#ccc"} /> 
                      <span>{product.avg_rating ? Number(product.avg_rating).toFixed(1) : 'Puan yok'}</span>
                      <span style={{ color: '#999' }}>({product.rating_count || 0} değerlendirme)</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginLeft: 'auto' }}>
                    <span className="product-price" style={{ margin: 0 }}>{product.pro_price} TL</span>
                    {isOrderMode && (
                      <button
                        className="btn btn-primary"
                        style={{ 
                          width: '32px', 
                          height: '32px', 
                          padding: 0, 
                          borderRadius: '50%', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center' 
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToLocalCart(product);
                        }}
                        title="Siparişe Ekle"
                      >
                        <Plus size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p>Ürün bulunamadı.</p>
            )}
          </div>

          {isOrderMode && localCart.length > 0 && (
            <div ref={cartRef} className="inline-cart-panel" style={{ marginTop: '30px', padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.2rem', marginBottom: '15px', color: '#1e293b' }}>
                <ShoppingBag size={20} style={{ color: '#b7d5ac' }} /> Aktif Siparişiniz
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                {localCart.map(item => (
                  <div key={item.pro_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontWeight: '600', color: '#334155' }}>{item.pro_name}</span>
                      <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{item.pro_price} TL</div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', background: 'white', borderRadius: '20px', padding: '2px', border: '1px solid #e2e8f0' }}>
                        <button 
                          onClick={() => handleUpdateLocalQty(item.pro_id, item.quantity - 1)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', display: 'flex', alignItems: 'center' }}
                        >
                          <Minus size={12} />
                        </button>
                        <span style={{ fontWeight: '700', padding: '0 4px', minWidth: '15px', textAlign: 'center' }}>{item.quantity}</span>
                        <button 
                          onClick={() => handleAddToLocalCart(item)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', display: 'flex', alignItems: 'center' }}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      
                      <span style={{ fontWeight: '700', color: '#1e293b', minWidth: '70px', textAlign: 'right' }}>
                        {(Number(item.pro_price) * item.quantity).toFixed(2)} TL
                      </span>
                      
                      <button 
                        onClick={() => handleRemoveFromLocalCart(item.pro_id)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', fontWeight: '800', fontSize: '1.1rem', color: '#1e293b' }}>
                <span>Toplam Tutar:</span>
                <span>
                  {localCart.reduce((sum, item) => sum + Number(item.pro_price) * item.quantity, 0).toFixed(2)} TL
                </span>
              </div>
              
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  onClick={handleOpenPaymentModal}
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '10px' }}
                >
                  {submitting ? 'Sipariş Veriliyor...' : 'Siparişi Tamamla'}
                </button>
                <button 
                  onClick={handleCancelOrder}
                  className="btn btn-outline"
                  style={{ padding: '10px 15px', color: '#ef4444', borderColor: '#ef4444' }}
                >
                  İptal Et
                </button>
              </div>
            </div>
          )}
        </div>
        
        <div className="cafe-comments-section">
          <h3>{activeProduct ? `${activeProduct.pro_name} - Yorumlar` : 'Kafe Genel Yorumları'}</h3>
          <div className="comments-list" style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '20px' }}>
            {comments.length > 0 ? (
              comments.map(com => (
                <div key={com.com_id} className={`comment-card ${com.is_google ? 'google-comment' : ''}`}>
                  <div className="comment-header">
                    <span className="comment-user">
                      {com.users_name}
                      {com.is_google && <span className="google-badge">Google Yorumu</span>}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="comment-date">{new Date(com.com_created_date).toLocaleDateString()}</span>
                      {user && com.user_id === user.id && !com.is_google && (
                        <button
                          onClick={() => handleDeleteComment(com.com_id)}
                          title="Yorumu Sil"
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#ef4444',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px',
                            transition: 'background 0.2s'
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = '#fee2e2'}
                          onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        >
                          <Trash2 size={14} /> Sil
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="comment-text">{com.com_text}</p>
                </div>
              ))
            ) : (
              <p style={{ color: '#888', padding: '20px 0' }}>Henüz yorum yapılmamış. İlk yorumu siz yapın!</p>
            )}
          </div>

              <div className="rating-form">
                <h4>Puan Ver & Yorum Yap</h4>
                {user ? (
                  <form onSubmit={handleAddComment}>
                    <div className="star-rating" style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '15px' }}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star 
                          key={star}
                          size={24}
                          className={`star ${star <= newRating ? 'active' : ''}`}
                          fill={star <= newRating ? "#f59e0b" : "none"}
                          onClick={() => setNewRating(star)}
                        />
                      ))}
                      {newRating > 0 && (
                        <button
                          type="button"
                          onClick={() => setNewRating(0)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            marginLeft: '10px',
                            fontWeight: '600'
                          }}
                        >
                          Puanı Temizle
                        </button>
                      )}
                    </div>
                    <textarea 
                      className="comment-input"
                      placeholder="Deneyimini paylaş... (İsteğe bağlı)"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                    />
                    <button 
                      type="submit" 
                      className="btn btn-primary" 
                      disabled={submitting}
                      style={{ width: '100%' }}
                    >
                      {submitting ? 'Gönderiliyor...' : 'Gönder'}
                    </button>
                  </form>
                ) : (
                  <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
                    <p style={{ marginBottom: '10px' }}>Yorum yapmak için giriş yapmalısınız.</p>
                    <Link to="/login" className="btn btn-outline small-btn">Giriş Yap</Link>
                  </div>
                )}
              </div>
        </div>
      </div>

      {isOrderMode && localCart.length > 0 && (
        <div 
          className="floating-cart-bar" 
          onClick={() => cartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
        >
          <div className="floating-cart-bar-content">
            <ShoppingBag size={20} />
            <span>Sepetinizde {localCart.reduce((sum, item) => sum + item.quantity, 0)} ürün var ({localCart.reduce((sum, item) => sum + Number(item.pro_price) * item.quantity, 0).toFixed(2)} TL)</span>
            <span className="go-to-cart-text">Siparişi Gör ➔</span>
          </div>
        </div>
      )}

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onConfirm={handleConfirmPayment}
        totalAmount={localCart.reduce((sum, item) => sum + Number(item.pro_price) * item.quantity, 0)}
        isSubmitting={submitting}
      />
    </div>
  );
};

export default CafeDetail;
