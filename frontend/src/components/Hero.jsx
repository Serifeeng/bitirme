import React from 'react';
import { Link } from 'react-router-dom';
import './Hero.css';

const Hero = () => {
  return (
    <section id="hero" className="hero">
      <div className="hero-container">
        <div className="hero-content">
          <h1 className="hero-title">
            En İyi Kafeleri <span className="highlight">Keşfet</span> & Fiyatları Karşılaştır
          </h1>
          <p className="hero-subtitle">
            Şehrindeki tüm kafeleri incele, ürün fiyatlarını karşılaştır ve diğer kullanıcıların yorumlarıyla en doğru tercihi yap.
          </p>
          
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary" style={{ padding: '15px 40px', fontSize: '1.1rem' }}>Üye Ol & Yorum Yap</Link>
          </div>
        </div>
        
        <div className="hero-visual">
          <div className="visual-placeholder">
            <div className="visual-shape shape-1"></div>
            <div className="visual-shape shape-2"></div>
            <div className="glass-card">
              <h3>Günün Kafesi</h3>
              <p>Latte - ₺85</p>
              <div className="rating">⭐⭐⭐⭐⭐</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
