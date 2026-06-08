import React, { useState, useEffect } from 'react';
import { api } from '../api';
import {
  Users,
  ShieldCheck,
  Package,
  FolderTree,
  ClipboardList,
  Receipt,
  ShoppingCart,
  TrendingUp,
  Percent
} from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await api.get('/admin/stats');
        if (data.success) {
          setStats(data.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to fetch platform statistics');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-650 text-red-655 text-red-600 border border-red-100 rounded-2xl p-6">
        <h3 className="font-bold text-sm">Failed to Load Dashboard</h3>
        <p className="text-xs mt-1">{error}</p>
      </div>
    );
  }

  const statCards = [
    { name: 'Total Users', value: stats.totalUsers, icon: Users, color: 'border-blue-500 bg-blue-50/40 text-blue-600' },
    { name: 'Authorized Buyers', value: stats.authorizedBuyers, icon: ShieldCheck, color: 'border-emerald-500 bg-emerald-50/40 text-emerald-600' },
    { name: 'Total Products', value: stats.totalProducts, icon: Package, color: 'border-purple-500 bg-purple-50/40 text-purple-600' },
    { name: 'Categories', value: stats.categories, icon: FolderTree, color: 'border-indigo-500 bg-indigo-50/40 text-indigo-650 text-indigo-600' },
    { name: 'Sub-Categories', value: stats.subCategories, icon: FolderTree, color: 'border-pink-500 bg-pink-50/40 text-pink-600' },
    { name: 'Customer Inquiries', value: stats.inquiries, icon: ClipboardList, color: 'border-orange-500 bg-orange-50/40 text-orange-600' },
    { name: 'Quotations Created', value: stats.quotations, icon: Receipt, color: 'border-teal-500 bg-teal-50/40 text-teal-600' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-indigo-950">Nexus control platform</h1>
        <p className="text-xs text-slate-500 mt-0.5">Platform overview and metric statistics</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const IconComponent = card.icon;
          return (
            <div
              key={index}
              className={`bg-white border-l-4 rounded-2xl p-6 shadow-sm border border-slate-200/60 flex items-center justify-between transition-all hover:-translate-y-0.5 hover:shadow-md ${card.color}`}
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {card.name}
                </span>
                <span className="text-2xl font-black text-slate-900 leading-none block">
                  {card.value}
                </span>
              </div>
              <div className="p-3 bg-white border border-slate-100 rounded-xl shadow-inner">
                <IconComponent size={22} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Helpful links info */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#312e81,transparent)] opacity-40"></div>
        <div className="space-y-2 relative z-10">
          <h3 className="text-lg font-bold">Quick Administrative Workflows</h3>
          <p className="text-xs text-indigo-200 max-w-xl">
            You can verify buyer applications in Users & Requests, CRUD product lines with specs in Products Catalog, and generate Quotation PDFs from Customer Inquiries.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-500 text-indigo-950 font-black text-xs px-4 py-2 rounded-xl relative z-10">
          <TrendingUp size={16} />
          <span>Active Operations</span>
        </div>
      </div>
    </div>
  );
}
