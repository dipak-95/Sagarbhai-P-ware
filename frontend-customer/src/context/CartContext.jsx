import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  
  // Local storage keys based on user identity or guest
  const userPrefix = user ? user.id : 'guest';
  const INQ_KEY = `b2b_inq_cart_${userPrefix}`;
  const ORD_KEY = `b2b_ord_cart_${userPrefix}`;

  const [inquiryCart, setInquiryCart] = useState([]);
  const [orderCart, setOrderCart] = useState([]);

  // Load carts from localStorage on mount/user change
  useEffect(() => {
    try {
      const storedInq = localStorage.getItem(INQ_KEY);
      const storedOrd = localStorage.getItem(ORD_KEY);
      
      setInquiryCart(storedInq ? JSON.parse(storedInq) : []);
      setOrderCart(storedOrd ? JSON.parse(storedOrd) : []);
    } catch (e) {
      console.error('Failed to parse cart storage', e);
    }
  }, [user]);

  // Persist carts when they change
  useEffect(() => {
    localStorage.setItem(INQ_KEY, JSON.stringify(inquiryCart));
  }, [inquiryCart, INQ_KEY]);

  useEffect(() => {
    localStorage.setItem(ORD_KEY, JSON.stringify(orderCart));
  }, [orderCart, ORD_KEY]);


  // --- Inquiry Cart Actions ---

  const addToInquiryCart = (product, quantity = 1) => {
    setInquiryCart(prev => {
      const existing = prev.find(item => item.product._id === product._id);
      if (existing) {
        return prev.map(item => 
          item.product._id === product._id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromInquiryCart = (productId) => {
    setInquiryCart(prev => prev.filter(item => item.product._id !== productId));
  };

  const updateInquiryQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromInquiryCart(productId);
      return;
    }
    setInquiryCart(prev => prev.map(item => 
      item.product._id === productId 
        ? { ...item, quantity }
        : item
    ));
  };

  const clearInquiryCart = () => {
    setInquiryCart([]);
  };

  const submitInquiry = async () => {
    if (inquiryCart.length === 0) {
      throw new Error('Inquiry cart is empty');
    }

    const items = inquiryCart.map(item => ({
      product: item.product._id,
      quantity: item.quantity
    }));

    try {
      const response = await api.post('/inquiries', { items });
      if (response.success) {
        clearInquiryCart();
        return response;
      }
    } catch (error) {
      throw error;
    }
  };


  // --- Order Cart Actions (Authorized Buyers only) ---

  const addToOrderCart = (product, quantity = 1) => {
    setOrderCart(prev => {
      const existing = prev.find(item => item.product._id === product._id);
      if (existing) {
        return prev.map(item => 
          item.product._id === product._id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromOrderCart = (productId) => {
    setOrderCart(prev => prev.filter(item => item.product._id !== productId));
  };

  const updateOrderQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromOrderCart(productId);
      return;
    }
    setOrderCart(prev => prev.map(item => 
      item.product._id === productId 
        ? { ...item, quantity }
        : item
    ));
  };

  const clearOrderCart = () => {
    setOrderCart([]);
  };

  const submitOrder = async () => {
    if (orderCart.length === 0) {
      throw new Error('Order cart is empty');
    }

    const items = orderCart.map(item => ({
      product: item.product._id,
      quantity: item.quantity
    }));

    try {
      const response = await api.post('/inquiries', { items });
      if (response.success) {
        clearOrderCart();
        return response;
      }
    } catch (error) {
      throw error;
    }
  };

  return (
    <CartContext.Provider value={{
      inquiryCart,
      orderCart,
      addToInquiryCart,
      removeFromInquiryCart,
      updateInquiryQuantity,
      clearInquiryCart,
      submitInquiry,
      addToOrderCart,
      removeFromOrderCart,
      updateOrderQuantity,
      clearOrderCart,
      submitOrder
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
