import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, Plus, Minus, ArrowLeft, CheckCircle } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import PaymentModal from '../components/PaymentModal';
import toast from 'react-hot-toast';
import './Cart.css';

// Kategori ve ürün adına göre görsel belirle (CafeDetail ile tutarlı)
const getProductImage = (catId, proName) => {
  const nameLower = (proName || '').toLowerCase();
  if (nameLower.includes('cheesecake') || nameLower.includes('san sebastian')) return '/images/products/cheesecake.jpg';
  if (nameLower.includes('sandwich') || nameLower.includes('sandviç') || nameLower.includes('tost') || nameLower.includes('börek')) return '/images/products/sandwich.jpg';
  if (nameLower.includes('cold brew') || nameLower.includes('nitro') || nameLower.includes('iced') || nameLower.includes('frappé')) return '/images/products/cold_coffee.jpg';
  if (nameLower.includes('filtre') || nameLower.includes('v60') || nameLower.includes('aeropress') || nameLower.includes('syphon') || nameLower.includes('batch brew')) return '/images/products/filter_coffee.jpg';
  if (nameLower.includes('çay') || nameLower.includes('chai') || nameLower.includes('türk kahvesi') || nameLower.includes('matcha')) return '/images/products/tea.jpg';
  if (nameLower.includes('kek') || nameLower.includes('brownie') || nameLower.includes('tart') || nameLower.includes('sufle') || nameLower.includes('tiramisu') || nameLower.includes('magnolia') || nameLower.includes('granola') || nameLower.includes('vegan') || nameLower.includes('yulaf') || nameLower.includes('glutensiz') || nameLower.includes('chia')) return '/images/products/cake.jpg';
  
  if (catId === 2) return '/images/products/cold_coffee.jpg';
  if (catId === 3) return '/images/products/filter_coffee.jpg';
  if (catId === 4) return '/images/products/cheesecake.jpg';
  if (catId === 5) return '/images/products/cake.jpg';
  if (catId === 6) return '/images/products/cake.jpg';
  if (catId === 7) return '/images/products/sandwich.jpg';
  if (catId === 8) return '/images/products/tea.jpg';
  return '/images/products/coffee.jpg';
};

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal } = useContext(CartContext);
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [ordering, setOrdering] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const handlePlaceOrder = () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (cartItems.length === 0) return;

    setIsPaymentModalOpen(true);
  };

  const handleConfirmPayment = async (cardDetails) => {
    setOrdering(true);
    const cafeId = cartItems[0].cafeId;

    try {
      const orderBody = {
        cafe_id: cafeId,
        total_price: cartTotal,
        items: cartItems.map(item => ({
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
        setSuccess(true);
        clearCart();
        setIsPaymentModalOpen(false);
        setTimeout(() => {
          navigate('/profile');
        }, 2000);
      } else {
        toast.error(data.error || 'Sipariş verilirken bir hata oluştu.');
      }
    } catch (error) {
      console.error("Order error:", error);
      toast.error('Ağ hatası. Lütfen tekrar deneyin.');
    } finally {
      setOrdering(false);
    }
  };

  if (success) {
    return (
      <div className="cart-success-container">
        <div className="success-card">
          <CheckCircle size={64} className="success-icon" />
          <h2>Siparişiniz Alındı!</h2>
          <p>Siparişiniz başarıyla oluşturuldu. Profilinize yönlendiriliyorsunuz...</p>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="cart-empty-container">
        <div className="empty-card">
          <ShoppingBag size={64} className="empty-icon" />
          <h2>Sepetiniz Boş</h2>
          <p>Henüz sepetinize bir ürün eklemediniz. Kafelerin menülerinden sipariş verebilirsiniz.</p>
          <Link to="/cafes" className="btn btn-primary">
            Kafeleri Keşfet
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page-container">
      <div className="cart-header">
        <Link to={`/cafes/${cartItems[0].cafeId}`} className="back-link">
          <ArrowLeft size={16} /> Menüye Geri Dön
        </Link>
        <h1>Sepetim</h1>
        <p className="cafe-subtitle">
          <strong>{cartItems[0].cafeName}</strong> şubesinden sipariş veriyorsunuz
        </p>
      </div>

      <div className="cart-content">
        <div className="cart-items-section">
          {cartItems.map(item => (
            <div key={item.pro_id} className="cart-item-card">
              <img 
                src={getProductImage(item.cat_id, item.pro_name)} 
                alt={item.pro_name} 
                className="cart-item-image"
              />
              <div className="cart-item-details">
                <h3>{item.pro_name}</h3>
                <span className="cart-item-price-unit">{item.pro_price} TL</span>
              </div>
              
              <div className="cart-item-actions">
                <div className="quantity-control">
                  <button 
                    onClick={() => updateQuantity(item.pro_id, item.quantity - 1)}
                    className="quantity-btn"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="quantity-value">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.pro_id, item.quantity + 1)}
                    className="quantity-btn"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                
                <span className="cart-item-total">
                  {(Number(item.pro_price) * item.quantity).toFixed(2)} TL
                </span>
                
                <button 
                  onClick={() => removeFromCart(item.pro_id)}
                  className="delete-item-btn"
                  title="Ürünü Sil"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
          
          <div className="cart-actions">
            <button onClick={clearCart} className="btn btn-outline-danger">
              Sepeti Temizle
            </button>
          </div>
        </div>

        <div className="cart-summary-section">
          <div className="summary-card">
            <h2>Sipariş Özeti</h2>
            <div className="summary-row">
              <span>Ara Toplam</span>
              <span>{cartTotal.toFixed(2)} TL</span>
            </div>
            <div className="summary-row">
              <span>Teslimat Ücreti</span>
              <span className="free-shipping">Ücretsiz</span>
            </div>
            <hr />
            <div className="summary-row total-row">
              <span>Toplam</span>
              <span>{cartTotal.toFixed(2)} TL</span>
            </div>

            {user ? (
              <button 
                onClick={handlePlaceOrder} 
                disabled={ordering} 
                className="btn btn-primary checkout-btn"
              >
                {ordering ? 'Sipariş Veriliyor...' : 'Siparişi Tamamla'}
              </button>
            ) : (
              <div className="login-warning-box">
                <p>Sipariş vermek için giriş yapmalısınız.</p>
                <Link to="/login" className="btn btn-outline login-redirect-btn">
                  Giriş Yap
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onConfirm={handleConfirmPayment}
        totalAmount={cartTotal}
        isSubmitting={ordering}
      />
    </div>
  );
};

export default Cart;
