import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { MapPin, Star, ArrowUpDown } from 'lucide-react';
import { CityContext } from '../context/CityContext';
import { getAvatarColor, getInitials } from '../utils/avatarHelper';
import './CafesLists.css';

const CafesList = () => {
  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState(''); // Başlangıçta sıralama yok
  const [searchParams] = useSearchParams();
  const query = searchParams.get('search') || '';
  const { selectedCity, setSelectedCity } = useContext(CityContext);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/cafes?search=${encodeURIComponent(query)}&city=${encodeURIComponent(selectedCity)}`)
      .then(res => {
        if (!res.ok) throw new Error('Data could not be fetched');
        return res.json();
      })
      .then(data => {
        setCafes(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [query, selectedCity]);

  // Sıralama mantığı: Eğer sortBy boşsa orijinal listeyi (cafes) kullan, değilse kopyalayıp sırala
  const sortedCafes = sortBy ? [...cafes].sort((a, b) => {
    switch (sortBy) {
      case 'price-asc':
        return (parseFloat(a.matched_price) || 999999) - (parseFloat(b.matched_price) || 999999);
      case 'price-desc':
        return (parseFloat(b.matched_price) || 0) - (parseFloat(a.matched_price) || 0);
      case 'rating-desc':
        return (parseFloat(b.cafe_avg_rating) || 0) - (parseFloat(a.cafe_avg_rating) || 0);
      case 'rating-asc':
        return (parseFloat(a.cafe_avg_rating) || 5) - (parseFloat(b.cafe_avg_rating) || 5);
      default:
        return 0;
    }
  }) : cafes;

  if (loading) return <div className="loading-state">Kafeler yükleniyor...</div>;
  if (error) return <div className="error-state">Hata: {error}</div>;

  return (
    <div className="cafes-page">
      <div className="list-header">
        <h2>{query ? `"${query}" için Arama Sonuçları` : 'Tüm Kafeler'}</h2>
        
        <div className="filters-container">
          <div className="city-filter-container">
            <label htmlFor="city-select"><MapPin size={16} /> Konum:</label>
            <select 
              id="city-select" 
              value={selectedCity} 
              onChange={(e) => setSelectedCity(e.target.value)}
              className="city-select"
            >
              <option value="İstanbul">İstanbul</option>
              <option value="Ankara">Ankara</option>
              <option value="İzmir">İzmir</option>
            </select>
          </div>

          <div className="sort-container">
            <label htmlFor="sort-select"><ArrowUpDown size={16} /> Sırala:</label>
            <select 
              id="sort-select" 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="">Sıralama Seçin</option>
              <option value="rating-desc">En Yüksek Puan</option>
              <option value="rating-asc">En Düşük Puan</option>
              <option value="price-asc">En Ucuz Ürün</option>
              <option value="price-desc">En Pahalı Ürün</option>
            </select>
          </div>
        </div>
      </div>

      <div className="cafes-grid">
        {sortedCafes.length === 0 ? (
          <p>Aradığınız kritere uygun kafe bulunamadı.</p>
        ) : (
          sortedCafes.map(cafe => (
            <Link key={cafe.cafe_id} to={`/cafes/${cafe.cafe_id}`} className="cafe-card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="cafe-image-placeholder" style={{ backgroundColor: getAvatarColor(cafe.cafe_name) + '22' }}>
                {cafe.cafe_logo ? (
                  <img 
                    src={`/images/${cafe.cafe_logo}`} 
                    alt={cafe.cafe_name} 
                    className="cafe-card-image"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const fallback = e.target.parentElement.querySelector('.cafe-avatar');
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div 
                  className="cafe-avatar" 
                  style={{ 
                    backgroundColor: getAvatarColor(cafe.cafe_name),
                    display: cafe.cafe_logo ? 'none' : 'flex' 
                  }}
                >
                  {getInitials(cafe.cafe_name)}
                </div>
                {/* Puan rozeti - resmin üzerinde */}
                {cafe.cafe_avg_rating && (
                  <div className="cafe-rating-badge">
                    <Star size={13} fill="#f59e0b" color="#f59e0b" />
                    <span>{cafe.cafe_avg_rating}</span>
                  </div>
                )}
              </div>
              <div className="cafe-info">
                <h3>{cafe.cafe_name}</h3>
                <p className="cafe-address"><MapPin size={16} /> {cafe.cafe_adres || cafe.cafe_address || 'Adres bilgisi yok'}</p>
                
                {/* Puan satırı */}
                <div className="cafe-card-rating">
                  {cafe.cafe_avg_rating ? (
                    <>
                      {[1,2,3,4,5].map(s => (
                        <Star 
                          key={s} 
                          size={14} 
                          fill={s <= Math.round(cafe.cafe_avg_rating) ? '#f59e0b' : 'none'}
                          color={s <= Math.round(cafe.cafe_avg_rating) ? '#f59e0b' : '#d1d5db'}
                        />
                      ))}
                      <span className="rating-text">{cafe.cafe_avg_rating}</span>
                      <span className="rating-count">({cafe.rating_count} değerlendirme)</span>
                    </>
                  ) : (
                    <span className="no-rating">Henüz değerlendirilmedi</span>
                  )}
                </div>

                {/* Arama modunda eşleşen ürün bilgisini göster */}
                {query && cafe.matched_product_name && (
                  <div className="matched-product-info">
                    <span className="product-match-name">{cafe.matched_product_name}:</span>
                    <span className="product-match-price">{cafe.matched_price} TL</span>
                  </div>
                )}
                
                <div className="btn btn-outline small-btn">Detayları Gör</div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default CafesList;
