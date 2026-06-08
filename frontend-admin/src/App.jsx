import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Categories from './pages/Categories';
import Products from './pages/Products';
import Inquiries from './pages/Inquiries';
import Quotations from './pages/Quotations';

function App() {
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Authenticate user on load if token is present
  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setAdminUser(null);
      setLoading(false);
      return;
    }

    try {
      // Inline fetch client here to avoid circular imports if any
      const response = await fetch('https://sagarbhai-p-ware.onrender.com/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      if (response.ok && data.success && data.user.role === 'admin') {
        setAdminUser(data.user);
      } else {
        localStorage.removeItem('token');
        setAdminUser(null);
      }
    } catch (e) {
      localStorage.removeItem('token');
      setAdminUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const handleLoginSuccess = (user) => {
    setAdminUser(user);
  };

  const handleLogout = () => {
    setAdminUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-indigo-950 flex items-center justify-center text-indigo-200">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Layout wrapper for authenticated admin views
  const Layout = ({ children }) => {
    if (!adminUser) {
      return <Navigate to="/login" replace />;
    }

    return (
      <div className="flex bg-slate-50 min-h-screen">
        <Sidebar onLogout={handleLogout} />
        <main className="flex-1 p-8 overflow-y-auto max-h-screen">
          {children}
        </main>
      </div>
    );
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Login Route */}
        <Route 
          path="/login" 
          element={
            adminUser ? <Navigate to="/" replace /> : <Login onLoginSuccess={handleLoginSuccess} />
          } 
        />

        {/* Dashboard Pages */}
        <Route path="/" element={<Layout><Dashboard /></Layout>} />
        <Route path="/users" element={<Layout><Users /></Layout>} />
        <Route path="/categories" element={<Layout><Categories /></Layout>} />
        <Route path="/products" element={<Layout><Products /></Layout>} />
        <Route path="/inquiries" element={<Layout><Inquiries /></Layout>} />
        <Route path="/quotations" element={<Layout><Quotations /></Layout>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
