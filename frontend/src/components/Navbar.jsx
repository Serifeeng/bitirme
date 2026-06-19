import React, { useState, useEffect, useContext } from 'react';
import { Coffee, Search, User, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import './Navbar.css';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);
  const navigate = useNavigate();

  const totalCartQuantity = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/cafes?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" style={{ textDecoration: 'none', color: 'inherit' }}>
          <Coffee size={28} className="logo-icon" />
          <span>CafeRate</span>
        </Link>
        
        <div className="navbar-links">
          <Link to="/" className="nav-link">Anasayfa</Link>
          <Link to="/cafes" className="nav-link">Kafeler</Link>
        </div>

        <form onSubmit={handleSearch} className="navbar-search">
          <input 
            type="text" 
            placeholder="Kafe ara..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="search-btn"><Search size={18} /></button>
        </form>
        
        <div className="navbar-actions">
          <Link to="/cart" className="cart-nav-btn">
            <ShoppingBag size={22} />
            {totalCartQuantity > 0 && (
              <span className="cart-badge">{totalCartQuantity}</span>
            )}
          </Link>
          
          {user ? (
            <div className="user-menu">
              <Link to="/profile" className="user-name nav-link" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <User size={18} /> {user.name}
              </Link>
              <button onClick={handleLogout} className="btn btn-outline" style={{marginLeft: '10px'}}>Çıkış</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline" style={{marginRight: '10px'}}>Giriş</Link>
              <Link to="/register" className="btn btn-primary">Kayıt Ol</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
