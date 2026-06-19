import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const localData = localStorage.getItem('cartItems');
    return localData ? JSON.parse(localData) : [];
  });

  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, cafeId, cafeName) => {
    // Farklı kafe kontrolü
    if (cartItems.length > 0 && cartItems[0].cafeId !== cafeId) {
      const confirmClear = window.confirm(
        `Sepetinizde "${cartItems[0].cafeName}" kafesinden ürünler bulunuyor. Sepetinizi boşaltıp "${cafeName}" kafesinden ürün eklemek ister misiniz?`
      );
      if (!confirmClear) return false;
      
      // Sepeti temizleyip yeni ürünü ekle
      setCartItems([{
        ...product,
        quantity: 1,
        cafeId,
        cafeName
      }]);
      return true;
    }

    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.pro_id === product.pro_id);
      if (existingItem) {
        return prevItems.map(item =>
          item.pro_id === product.pro_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevItems, { ...product, quantity: 1, cafeId, cafeName }];
    });
    return true;
  };

  const removeFromCart = (proId) => {
    setCartItems(prevItems => prevItems.filter(item => item.pro_id !== proId));
  };

  const updateQuantity = (proId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(proId);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.pro_id === proId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.pro_price) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
