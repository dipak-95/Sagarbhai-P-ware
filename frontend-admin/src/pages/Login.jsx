import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { Shield } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      const data = await api.post('/auth/login', {
        identifier: email, // Backend allows identifier to be email
        password
      });

      if (data.success) {
        if (data.user.role !== 'admin') {
          setError('Access Denied. You must be an Administrator to access this application.');
          localStorage.removeItem('token');
          setLoading(false);
          return;
        }

        localStorage.setItem('token', data.token);
        if (onLoginSuccess) onLoginSuccess(data.user);
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Invalid administrator credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-950 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-950 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-100">
            <Shield size={24} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Admin Console</h2>
          <p className="text-xs text-slate-500 mt-1">Sign in with administrator credentials</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-650 text-red-655 text-red-600 border border-red-100 rounded-xl px-4 py-3 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Admin Email</label>
            <input
              type="email"
              placeholder="admin@nexus.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-55 bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-650 focus:border-indigo-650 focus:ring-indigo-600 focus:border-indigo-600 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-55 bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-650 focus:border-indigo-650 focus:ring-indigo-600 focus:border-indigo-600 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-950 hover:bg-indigo-900 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              'Sign In to Dashboard'
            )}
          </button>
        </form>

        <div className="text-[10px] text-slate-400 text-center leading-normal pt-2 border-t border-slate-100">
          Nexus Private Wholesale Network Control Centre. Unauthorized access is recorded.
        </div>
      </div>
    </div>
  );
}
