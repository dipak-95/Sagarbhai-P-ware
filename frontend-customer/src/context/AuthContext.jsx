import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buyerRequest, setBuyerRequest] = useState(null);

  const fetchMe = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await api.get('/auth/me');
      if (data.success) {
        setUser(data.user);
        // If logged in, fetch buyer request status
        await fetchBuyerRequestStatus();
      } else {
        logout();
      }
    } catch (err) {
      console.error('Error fetching current user:', err.message);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const fetchBuyerRequestStatus = async () => {
    try {
      const data = await api.get('/buyer-requests/my-status');
      if (data.success) {
        setBuyerRequest(data.data);
      }
    } catch (err) {
      console.error('Error fetching buyer request status:', err.message);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (identifier, password) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/login', { identifier, password });
      if (data.success) {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        await fetchBuyerRequestStatus();
        return { success: true };
      }
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/register', userData);
      if (data.success) {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return { success: true };
      }
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setBuyerRequest(null);
  };

  const applyForBuyer = async () => {
    try {
      const data = await api.post('/buyer-requests', {});
      if (data.success) {
        setBuyerRequest(data.data);
        return { success: true };
      }
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const value = {
    user,
    loading,
    buyerRequest,
    login,
    register,
    logout,
    applyForBuyer,
    refreshUser: fetchMe
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
