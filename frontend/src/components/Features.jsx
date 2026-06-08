import React from 'react';
import { MapPin, TrendingUp, MessageSquareText } from 'lucide-react';
import './Features.css';

const Features = () => {
  const featureList = [
    {
      id: 1,
      icon: <MapPin size={40} />,
      title: "Şehrini Keşfet",
      description: "Bulunduğun şehirdeki veya ilçedeki tüm kafeleri anında görüntüle."
    },
    {
      id: 2,
      icon: <TrendingUp size={40} />,
      title: "Fiyatları Karşılaştır",
      description: "Hangi kafede hangi ürün daha uygun fiyatlı hemen öğren ve tasarruf et."
    },
    {
      id: 3,
      icon: <MessageSquareText size={40} />,
      title: "Gerçek Yorumlar",
      description: "Sadece üyelerin yapabildiği dürüst yorumlar ile en iyi mekanları kolayca bul."
    }
  ];

  return (
    <section id="features" className="features">
      <div className="features-container">
        <div className="section-header">
          <h2>Nasıl Çalışır?</h2>
          <p>En iyi kafe deneyimini bulmak için ihtiyacın olan her şey burada</p>
        </div>
        
        <div className="features-grid">
          {featureList.map((feature) => (
            <div key={feature.id} className="feature-card">
              <div className="feature-icon-wrapper">
                {feature.icon}
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-desc">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
