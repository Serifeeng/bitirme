import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Phone, Clock, ArrowLeft, Star, MessageSquare, Globe } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { getAvatarColor, getInitials } from '../utils/avatarHelper';
import './CafeDetail.css';

// Kategori ve ürün adına göre görsel belirle
const getProductImage = (catId, proName, proImg) => {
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
  const { addToCart } = useContext(CartContext);
  const [cafe, setCafe] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Yorumlar için state
  const [activeProduct, setActiveProduct] = useState(null); 
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [cafeRating, setCafeRating] = useState({ average_rating: 0, rating_count: 0 });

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
    if (!newComment.trim()) return;
    setSubmitting(true);

    try {
      const body = activeProduct 
        ? { pro_id: activeProduct.pro_id, com_text: newComment }
        : { cafe_id: id, com_text: newComment };

      // Önce yorumu ekle
      const comRes = await fetch('/api/comments', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      const ratingBody = activeProduct
        ? { pro_id: activeProduct.pro_id, rating: newRating }
        : { cafe_id: id, rating: newRating };

      // Sonra puanı ekle (veya güncelle)
      await fetch('/api/ratings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(ratingBody)
      });

      if (comRes.ok) {
        // Yorumları tekrar çek
        const fetchUrl = activeProduct 
          ? `/api/comments/${activeProduct.pro_id}` 
          : `/api/comments/cafe/${id}`;
          
        const updatedComments = await fetch(fetchUrl).then(r => r.json());
        setComments(updatedComments);
        setNewComment('');
        
        // Eğer kafe puanıysa özeti güncelle
        if (!activeProduct) {
          const updatedRating = await fetch(`/api/ratings/cafe/${id}/summary`).then(r => r.json());
          setCafeRating(updatedRating);
        }
        
        alert('Yorumunuz ve puanınız başarıyla eklendi!');
      }
    } catch (err) {
      console.error("Submit error:", err);
      alert('Bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading-state">Detaylar yükleniyor...</div>;
  if (error) return <div className="error-state">Hata: {error}</div>;
  if (!cafe) return <div className="error-state">Kafe bulunamadı.</div>;

  return (
    <div className="cafe-detail-page">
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2>Menü ve Ürünler</h2>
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
                    src={getProductImage(product.cat_id, product.pro_name, product.pro_img)}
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
                    <button
                      className="btn btn-primary"
                      style={{ padding: '8px 14px', fontSize: '0.85rem', whiteSpace: 'nowrap', borderRadius: '8px' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product, Number(id), cafe.cafe_name);
                      }}
                    >
                      Sepete Ekle
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p>Ürün bulunamadı.</p>
            )}
          </div>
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
                    <span className="comment-date">{new Date(com.com_created_date).toLocaleDateString()}</span>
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
                    <div className="star-rating">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star 
                          key={star}
                          size={24}
                          className={`star ${star <= newRating ? 'active' : ''}`}
                          fill={star <= newRating ? "#f59e0b" : "none"}
                          onClick={() => setNewRating(star)}
                        />
                      ))}
                    </div>
                    <textarea 
                      className="comment-input"
                      placeholder="Deneyimini paylaş..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      required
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
    </div>
  );
};

export default CafeDetail;
