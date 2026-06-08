import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { ArrowRight, FileText, ShoppingBag, Shield, CheckCircle } from 'lucide-react';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/catalog/categories');
        if (res.success) {
          setCategories(res.data.slice(0, 4)); // Get first 4
        }
      } catch (err) {
        console.error('Error fetching categories:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-indigo-950 text-white py-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#312e81,transparent)] opacity-40"></div>
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-6">
            <Shield size={12} /> B2B Wholesalers & Distributors Only
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-none mb-6">
            Private Catalog. <br/>
            <span className="text-emerald-400">Custom B2B Quotations.</span>
          </h1>
          <p className="text-lg sm:text-xl text-indigo-200 max-w-2xl mx-auto mb-10">
            Showcase product specifications directly to bulk purchasers while protecting margins. Inquire online, download PDF quotations, and place direct orders after authorization.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/catalog"
              className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-indigo-950 font-bold px-8 py-4 rounded-full shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
            >
              <span>Explore Catalog</span>
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto border border-indigo-700 hover:bg-indigo-900/50 text-white font-medium px-8 py-4 rounded-full transition-all flex items-center justify-center"
            >
              Register Business
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-start">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center mb-6">
              <Shield size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Hidden Retail Pricing</h3>
            <p className="text-slate-600 text-sm">
              We protect your commercial pricing from competitors and retail customers. Detailed specs are visible to logged-in buyers, but all unit pricing remains private.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-start">
            <div className="w-12 h-12 bg-indigo-500/10 text-indigo-600 rounded-xl flex items-center justify-center mb-6">
              <FileText size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Generate Instant Quotations</h3>
            <p className="text-slate-600 text-sm">
              Submit product inquiries with custom quantities. Our administrators will review the requirements and deliver signed PDF quotations directly to your dashboard.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-start">
            <div className="w-12 h-12 bg-purple-500/10 text-purple-600 rounded-xl flex items-center justify-center mb-6">
              <ShoppingBag size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Authorized Buyer Program</h3>
            <p className="text-slate-600 text-sm">
              Apply to become an Authorized Buyer. Once approved, receive a unique Buyer Code which unlocks full cart checkouts and fast order submission capabilities.
            </p>
          </div>
        </div>
      </section>

      {/* Categories Spotlight */}
      <section className="bg-slate-100 py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Featured Categories</h2>
              <p className="text-sm text-slate-600">Browse products organized by commercial categories</p>
            </div>
            <Link to="/catalog" className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold flex items-center gap-1">
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="bg-white text-center py-12 rounded-2xl border border-slate-200">
              <p className="text-slate-500 text-sm">No categories registered yet. Log in to admin to add them.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/catalog?category=${category._id}`}
                  className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-md hover:border-emerald-500/40 transition-all flex flex-col justify-between group"
                >
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {category.name}
                  </h3>
                  <span className="text-xs text-indigo-600 font-semibold mt-4 flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                    Explore <ArrowRight size={12} />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Steps section */}
      <section className="max-w-5xl mx-auto py-20 px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl font-extrabold text-slate-950 mb-4">How It Works</h2>
        <p className="text-slate-600 text-sm max-w-lg mx-auto mb-16">Get custom pricing and start ordering in 4 simple steps</p>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-indigo-950 text-emerald-400 font-bold rounded-full flex items-center justify-center mb-4">1</div>
            <h4 className="font-bold text-slate-900 text-sm mb-1">Create Account</h4>
            <p className="text-xs text-slate-600">Register with company details</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-indigo-950 text-emerald-400 font-bold rounded-full flex items-center justify-center mb-4">2</div>
            <h4 className="font-bold text-slate-900 text-sm mb-1">Inquire Products</h4>
            <p className="text-xs text-slate-600">Add catalog items & submit</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-indigo-950 text-emerald-400 font-bold rounded-full flex items-center justify-center mb-4">3</div>
            <h4 className="font-bold text-slate-900 text-sm mb-1">Get PDF Quotation</h4>
            <p className="text-xs text-slate-600">Admin reviews and prices items</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-indigo-950 text-emerald-400 font-bold rounded-full flex items-center justify-center mb-4">4</div>
            <h4 className="font-bold text-slate-900 text-sm mb-1">Unlock Ordering</h4>
            <p className="text-xs text-slate-600">Apply for buyer status to order</p>
          </div>
        </div>
      </section>
    </div>
  );
}
