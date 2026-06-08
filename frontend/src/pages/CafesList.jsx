import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { MapPin, Star, ArrowUpDown } from 'lucide-react';
import { getAvatarColor, getInitials } from '../utils/avatarHelper';
import './CafesLists.css';

const CafesList = () => {
  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState(''); // Başlangıçta sıralama yok
  const [searchParams] = useSearchParams();
  const query = searchParams.get('search') || '';

  useEffect(() => {
    setLoading(true);
    fetch(`/api/cafes?search=${encodeURIComponent(query)}`)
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
  }, [query]);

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

      <div className="cafes-grid">
        {sortedCafes.length === 0 ? (
          <p>Aradığınız kritere uygun kafe bulunamadı.</p>
        ) : (
          sortedCafes.map(cafe => (
            <Link key={cafe.cafe_id} to={`/cafes/${cafe.cafe_id}`} className="cafe-card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="cafe-image-placeholder" style={{ backgroundColor: getAvatarColor(cafe.cafe_name) + '22' }}>
                <div className="cafe-avatar" style={{ backgroundColor: getAvatarColor(cafe.cafe_name) }}>
                  {getInitials(cafe.cafe_name)}
                </div>
                {/* Puan bilgisi bu listede artık gösterilmiyor (tasarım kararı: düz liste) */}
              </div>
              <div className="cafe-info">
                <h3>{cafe.cafe_name}</h3>
                <p className="cafe-address"><MapPin size={16} /> {cafe.cafe_adres || cafe.cafe_address || 'Adres bilgisi yok'}</p>
                
                {/* Arama modunda eşleşen ürün bilgisini göster, normal modda (düz ekran) gizle */}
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
