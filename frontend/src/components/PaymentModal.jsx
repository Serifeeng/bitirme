import React, { useState } from 'react';
import { X, Lock, ShieldCheck, CreditCard } from 'lucide-react';
import './PaymentModal.css';

const PaymentModal = ({ isOpen, onClose, onConfirm, totalAmount, isSubmitting }) => {
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [isFlipped, setIsFlipped] = useState(false);
  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  // Format Card Number (adds space every 4 digits)
  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, ''); // only digits
    if (value.length > 16) value = value.slice(0, 16);
    
    // Add spaces
    const parts = [];
    for (let i = 0; i < value.length; i += 4) {
      parts.push(value.slice(i, i + 4));
    }
    setCardNumber(parts.join(' '));
    if (errors.cardNumber) {
      setErrors(prev => ({ ...prev, cardNumber: '' }));
    }
  };

  // Format Expiry Date (MM/YY)
  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);

    if (value.length > 2) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setExpiryDate(value);
    if (errors.expiryDate) {
      setErrors(prev => ({ ...prev, expiryDate: '' }));
    }
  };

  // Format CVV (max 3 digits)
  const handleCvvChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 3) value = value.slice(0, 3);
    setCvv(value);
    if (errors.cvv) {
      setErrors(prev => ({ ...prev, cvv: '' }));
    }
  };

  // Handle Card Holder Name
  const handleHolderChange = (e) => {
    // Only letters and spaces (including Turkish characters)
    let value = e.target.value.replace(/[^a-zA-ZçÇğĞıİöÖşŞüÜ\s]/g, '');
    setCardHolder(value.toUpperCase());
    if (errors.cardHolder) {
      setErrors(prev => ({ ...prev, cardHolder: '' }));
    }
  };

  // Detect card type based on first digit
  const getCardType = () => {
    if (cardNumber.startsWith('4')) return 'Visa';
    if (cardNumber.startsWith('5')) return 'Mastercard';
    if (cardNumber.startsWith('3')) return 'American Express';
    if (cardNumber.startsWith('6')) return 'Discover';
    return 'Generic';
  };

  // Validate fields
  const validateForm = () => {
    const newErrors = {};
    const cleanCardNumber = cardNumber.replace(/\s/g, '');

    if (!cardHolder.trim() || cardHolder.trim().length < 3) {
      newErrors.cardHolder = 'Lütfen geçerli bir kart sahibi adı girin.';
    }

    if (cleanCardNumber.length !== 16) {
      newErrors.cardNumber = 'Kart numarası 16 haneli olmalıdır.';
    }

    if (!expiryDate || expiryDate.length !== 5) {
      newErrors.expiryDate = 'Geçerli bir tarih girin (AA/YY).';
    } else {
      const [month, year] = expiryDate.split('/');
      const monthNum = parseInt(month, 10);
      if (monthNum < 1 || monthNum > 12) {
        newErrors.expiryDate = 'Ay bilgisi 01-12 arasında olmalıdır.';
      }
    }

    if (cvv.length !== 3) {
      newErrors.cvv = 'CVV 3 haneli olmalıdır.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onConfirm({
        cardNumber,
        cardHolder,
        expiryDate,
        cvv
      });
    }
  };

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal-container">
        
        {/* Modal Header */}
        <div className="payment-modal-header">
          <div className="header-title">
            <Lock size={18} className="lock-icon" />
            <h3>Güvenli Ödeme</h3>
          </div>
          <button className="close-btn" onClick={onClose} disabled={isSubmitting}>
            <X size={20} />
          </button>
        </div>

        {/* Visual Interactive Credit Card */}
        <div className="card-preview-wrapper">
          <div className={`credit-card-preview ${isFlipped ? 'flipped' : ''}`}>
            
            {/* Front Side */}
            <div className="card-face card-front">
              <div className="card-glow"></div>
              <div className="card-top">
                <div className="card-chip"></div>
                <div className="card-logo-badge">{getCardType()}</div>
              </div>
              <div className="card-number-display">
                {cardNumber || '•••• •••• •••• ••••'}
              </div>
              <div className="card-bottom">
                <div className="card-holder-display">
                  <span className="card-label">KART SAHİBİ</span>
                  <span className="card-value">{cardHolder || 'AD SOYAD'}</span>
                </div>
                <div className="card-expiry-display">
                  <span className="card-label">SKT</span>
                  <span className="card-value">{expiryDate || 'AA/YY'}</span>
                </div>
              </div>
            </div>

            {/* Back Side */}
            <div className="card-face card-back">
              <div className="card-glow"></div>
              <div className="card-black-strip"></div>
              <div className="card-signature-area">
                <span className="card-signature-label">GÜVENLİK KODU</span>
                <div className="card-signature-line"></div>
                <div className="card-cvv-display">{cvv || '•••'}</div>
              </div>
              <div className="card-back-info">
                <ShieldCheck size={20} className="shield-icon" />
                <span>SSL Secure Payment System</span>
              </div>
            </div>

          </div>
        </div>

        {/* Payment Form */}
        <form onSubmit={handleSubmit} className="payment-form">
          
          <div className="form-group">
            <label htmlFor="cardHolder">Kart Üzerindeki İsim</label>
            <input
              type="text"
              id="cardHolder"
              placeholder="KART SAHİBİ"
              value={cardHolder}
              onChange={handleHolderChange}
              onFocus={() => setIsFlipped(false)}
              className={errors.cardHolder ? 'input-error' : ''}
              required
              disabled={isSubmitting}
            />
            {errors.cardHolder && <span className="error-text">{errors.cardHolder}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="cardNumber">Kart Numarası</label>
            <div className="input-with-icon">
              <input
                type="text"
                id="cardNumber"
                placeholder="0000 0000 0000 0000"
                value={cardNumber}
                onChange={handleCardNumberChange}
                onFocus={() => setIsFlipped(false)}
                className={errors.cardNumber ? 'input-error' : ''}
                required
                disabled={isSubmitting}
              />
              <CreditCard size={18} className="input-icon" />
            </div>
            {errors.cardNumber && <span className="error-text">{errors.cardNumber}</span>}
          </div>

          <div className="form-row">
            <div className="form-group half-width">
              <label htmlFor="expiryDate">Son Kullanma Tarihi</label>
              <input
                type="text"
                id="expiryDate"
                placeholder="AA/YY"
                value={expiryDate}
                onChange={handleExpiryChange}
                onFocus={() => setIsFlipped(false)}
                className={errors.expiryDate ? 'input-error' : ''}
                required
                disabled={isSubmitting}
              />
              {errors.expiryDate && <span className="error-text">{errors.expiryDate}</span>}
            </div>

            <div className="form-group half-width">
              <label htmlFor="cvv">CVV</label>
              <input
                type="text"
                id="cvv"
                placeholder="123"
                value={cvv}
                onChange={handleCvvChange}
                onFocus={() => setIsFlipped(true)}
                onBlur={() => setIsFlipped(false)}
                className={errors.cvv ? 'input-error' : ''}
                required
                disabled={isSubmitting}
              />
              {errors.cvv && <span className="error-text">{errors.cvv}</span>}
            </div>
          </div>

          {/* Secure Badges */}
          <div className="secure-badge-container">
            <ShieldCheck size={16} className="secure-icon" />
            <span>Kart bilgileriniz şifrelenir ve asla kaydedilmez.</span>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="payment-submit-btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="spinner-container">
                <span className="spinner"></span>
                Sipariş İletiliyor...
              </span>
            ) : (
              `${totalAmount.toFixed(2)} TL Ödeme Yap & Sipariş Ver`
            )}
          </button>
        </form>

      </div>
    </div>
  );
};

export default PaymentModal;
