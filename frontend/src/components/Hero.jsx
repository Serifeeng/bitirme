import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Star, TrendingUp, MessageSquare, MapPin, ArrowRight, Coffee, Users, BarChart2 } from 'lucide-react';
import { CityContext } from '../context/CityContext';
import './Hero.css';

// STATS removed to be dynamically generated in the component

const Hero = () => {
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [topCafes, setTopCafes] = useState([]);
  const [loadingTop, setLoadingTop] = useState(true);
  const [siteStats, setSiteStats] = useState({ cafes: 0, products: 0, reviews: 0, users: 0 });
  const { selectedCity, setSelectedCity } = useContext(CityContext);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        setSiteStats({
          cafes: data.cafes || 0,
          products: data.products || 0,
          reviews: data.reviews || 0,
          users: data.users || 0
        });
      })
      .catch(err => console.error("Error fetching stats:", err));
  }, []);

  useEffect(() => {
    setLoadingTop(true);
    fetch(`/api/cafes?city=${encodeURIComponent(selectedCity)}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          // Sort by rating desc
          const sorted = [...data].sort((a, b) => (parseFloat(b.cafe_avg_rating) || 0) - (parseFloat(a.cafe_avg_rating) || 0));
          setTopCafes(sorted.slice(0, 5));
        }
        setLoadingTop(false);
      })
      .catch(err => {
        console.error("Error fetching top cafes:", err);
        setLoadingTop(false);
      });
  }, [selectedCity]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/cafes?search=${encodeURIComponent(query.trim())}`);
    else navigate('/cafes');
  };

  return (
    <>
      {/* ─── HERO ─────────────────────────────────────────── */}
      <section className="hero-v2">
        <div className="hero-v2-bg">
          <div className="hero-v2-orb orb-1" />
          <div className="hero-v2-orb orb-2" />
          <div className="hero-v2-orb orb-3" />
        </div>

        <div className="hero-v2-container">
          {/* Sol: Metin + arama */}
          <div className="hero-v2-left">

            <h1 className="hero-v2-title">
              Kahveni Bul<br />
              <span className="hero-v2-highlight">Fiyatları Karşılaştır</span>
            </h1>

            <form className="hero-v2-search" onSubmit={handleSearch}>
              <Search size={20} className="search-ico" />
              <input
                type="text"
                placeholder="Kafe veya ürün ara… (Latte, Cheesecake…)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="hero-v2-input"
              />
              <button type="submit" className="hero-v2-search-btn">Ara</button>
            </form>

            <div className="hero-v2-ctas">
              <Link to="/cafes" className="btn-hero-primary">
                Kafeleri Keşfet <ArrowRight size={18} />
              </Link>
              <Link to="/register" className="btn-hero-secondary">
                Üye Ol &amp; Yorum Yap
              </Link>
            </div>
          </div>

          {/* Sağ: Top 5 kafe listesi */}
          <div className="hero-v2-right">
            <div className="top-cafes-card">
              <div className="top-cafes-header">
                <TrendingUp size={18} />
                <span>En Yüksek Puanlı Kafeler ({selectedCity})</span>
              </div>
              <ul className="top-cafes-list">
                {loadingTop ? (
                  <div className="top-cafes-loading">Yükleniyor...</div>
                ) : topCafes.length === 0 ? (
                  <div className="top-cafes-empty">Bu şehirde henüz kafe bulunmuyor.</div>
                ) : (
                  topCafes.map((cafe, i) => (
                    <li key={cafe.cafe_id}>
                      <Link to={`/cafes/${cafe.cafe_id}`} className="top-cafe-row">
                        <span className="top-cafe-rank">#{i + 1}</span>
                        <img
                          src={`/images/${cafe.cafe_logo}`}
                          alt={cafe.cafe_name}
                          className="top-cafe-logo"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <div className="top-cafe-info">
                          <span className="top-cafe-name">{cafe.cafe_name}</span>
                          <span className="top-cafe-location">
                            <MapPin size={12} /> {cafe.cafe_address ? cafe.cafe_address.split('/')[0] : selectedCity}
                          </span>
                        </div>
                        <div className="top-cafe-rating">
                          <Star size={14} fill="#f59e0b" color="#f59e0b" />
                          <span>{cafe.cafe_avg_rating || '0.0'}</span>
                        </div>
                      </Link>
                    </li>
                  ))
                )}
              </ul>
              <Link to="/cafes" className="top-cafes-all">
                Tümünü Gör <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* İstatistik şeridi */}
        <div className="stats-strip">
          {[
            { icon: <Coffee size={28} />, value: siteStats.cafes, label: 'Kafe' },
            { icon: <BarChart2 size={28} />, value: `${siteStats.products}+`, label: 'Ürün' },
            { icon: <MessageSquare size={28} />, value: `${siteStats.reviews}+`, label: 'Değerlendirme' },
            { icon: <Users size={28} />, value: siteStats.users, label: 'Kullanıcı' },
          ].map((s, i) => (
            <div className="stat-item" key={i}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── NASIL ÇALIŞIR ────────────────────────────────── */}
      <section className="how-section">
        <div className="how-container">
          <div className="how-header">
            <span className="section-pill">Nasıl Çalışır?</span>
            <h2>Doğru Kafe Seçimi <span className="how-highlight">3 Adımda</span></h2>
            <p>Zaman kaybetmeden en uygun kafe deneyimini yakala</p>
          </div>
          <div className="how-steps">
            {[
              {
                num: '01',
                icon: <Search size={32} />,
                title: 'Ara & Keşfet',
                desc: 'Ürün veya kafe adıyla arama yap.'
              },
              {
                num: '02',
                icon: <BarChart2 size={32} />,
                title: 'Karşılaştır',
                desc: 'Aynı ürünün farklı kafelerdeki fiyatını ve puanını yan yana gör. Anında karar ver.'
              },
              {
                num: '03',
                icon: <MessageSquare size={32} />,
                title: 'Yorum Yap',
                desc: 'Gittiğin kafeyi ve denediğin ürünü puanla. Topluluğa katkı sağla.'
              },
            ].map((step) => (
              <div className="how-step" key={step.num}>
                <div className="step-num">{step.num}</div>
                <div className="step-icon-wrap">{step.icon}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ───────────────────────────────────── */}
      <section className="cta-banner">
        <div className="cta-banner-inner">
          <div className="cta-text">
            <h2>Favori kafen hangisi?</h2>
            <p>Puan ver, yorum yaz, diğer kahve severlere yol göster.</p>
          </div>
          <Link to="/register" className="btn-hero-primary">
            Hemen Üye Ol <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
};

export default Hero;
