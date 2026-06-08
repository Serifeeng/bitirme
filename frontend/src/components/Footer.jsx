import React from 'react';
import { Camera, MessageCircle, Users, Code } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer" id="contact">
      <div className="footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <h2>CafeRate</h2>
            <p>Şehrindeki kafeleri keşfet, fiyatları karşılaştır, deneyimini paylaş.</p>
          </div>
          <div className="footer-social">
            <a href="#" className="social-icon"><Camera size={24} /></a>
            <a href="#" className="social-icon"><MessageCircle size={24} /></a>
            <a href="#" className="social-icon"><Users size={24} /></a>
            <a href="#" className="social-icon"><Code size={24} /></a>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} CafeRate. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
