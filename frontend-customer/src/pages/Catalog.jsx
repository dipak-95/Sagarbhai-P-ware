import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Filter, Search, ChevronRight, ClipboardList, ShoppingCart, Info, Eye } from 'lucide-react';

export default function Catalog() {
  const { user } = useAuth();
  const { addToInquiryCart, addToOrderCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState(null);

  // Read URL params
  const categoryFilter = searchParams.get('category') || '';
  const subCategoryFilter = searchParams.get('subcategory') || '';
  const searchQuery = searchParams.get('search') || '';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch categories
        const catRes = await api.get('/catalog/categories');
        if (catRes.success) setCategories(catRes.data);

        // Fetch subcategories
        const subCatUrl = categoryFilter 
          ? `/catalog/subcategories?category=${categoryFilter}` 
          : '/catalog/subcategories';
        const subRes = await api.get(subCatUrl);
        if (subRes.success) setSubCategories(subRes.data);

        // Fetch products
        let productUrl = `/catalog/products?isActive=true`;
        if (categoryFilter) productUrl += `&category=${categoryFilter}`;
        if (subCategoryFilter) productUrl += `&subCategory=${subCategoryFilter}`;
        if (searchQuery) productUrl += `&search=${encodeURIComponent(searchQuery)}`;
        
        const prodRes = await api.get(productUrl);
        if (prodRes.success) setProducts(prodRes.data);

      } catch (err) {
        console.error('Error fetching catalog data:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [categoryFilter, subCategoryFilter, searchQuery]);

  const handleCategorySelect = (id) => {
    const newParams = new URLSearchParams(searchParams);
    if (id) {
      newParams.set('category', id);
      newParams.delete('subcategory'); // Reset subcategory when category changes
    } else {
      newParams.delete('category');
      newParams.delete('subcategory');
    }
    setSearchParams(newParams);
  };

  const handleSubCategorySelect = (id) => {
    const newParams = new URLSearchParams(searchParams);
    if (id) {
      newParams.set('subcategory', id);
    } else {
      newParams.delete('subcategory');
    }
    setSearchParams(newParams);
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    const newParams = new URLSearchParams(searchParams);
    if (query) {
      newParams.set('search', query);
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  };

  const triggerSuccess = (message) => {
    setSuccessMsg(message);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
      {/* Toast Alert */}
      {successMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle className="text-emerald-400" size={18} />
          <span className="text-sm font-medium">{successMsg}</span>
        </div>
      )}

      {/* Catalog Title */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-indigo-950">Wholesale Product Catalog</h1>
          <p className="text-sm text-slate-500">Hiding commercial rates. Add to list and submit inquiries.</p>
        </div>

        {/* Dynamic Search Box */}
        <div className="relative max-w-sm w-full">
          <input
            type="text"
            placeholder="Search within this view..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-sm rounded-xl pl-4 pr-10 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all shadow-sm"
          />
          <Search className="absolute right-3 top-3.5 text-slate-400" size={16} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* --- Sidebar Filters --- */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Filter size={16} className="text-indigo-600" /> Categories
            </h3>
            <ul className="space-y-1">
              <li>
                <button
                  onClick={() => handleCategorySelect('')}
                  className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-between ${
                    !categoryFilter ? 'bg-indigo-950 text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span>All Categories</span>
                  <ChevronRight size={14} />
                </button>
              </li>
              {categories.map(cat => (
                <li key={cat._id}>
                  <button
                    onClick={() => handleCategorySelect(cat._id)}
                    className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-between ${
                      categoryFilter === cat._id ? 'bg-indigo-950 text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <ChevronRight size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Sub-categories Filter (Visible if any subcategories exist) */}
          {subCategories.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                <Filter size={16} className="text-indigo-600" /> Sub-Categories
              </h3>
              <ul className="space-y-1">
                <li>
                  <button
                    onClick={() => handleSubCategorySelect('')}
                    className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-between ${
                      !subCategoryFilter ? 'bg-indigo-950 text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span>All Sub-categories</span>
                    <ChevronRight size={14} />
                  </button>
                </li>
                {subCategories.map(sub => (
                  <li key={sub._id}>
                    <button
                      onClick={() => handleSubCategorySelect(sub._id)}
                      className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-between ${
                        subCategoryFilter === sub._id ? 'bg-indigo-950 text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="truncate">{sub.name}</span>
                      <ChevronRight size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* --- Products Listing Grid --- */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
                  <div className="h-44 bg-slate-200 rounded-xl animate-pulse"></div>
                  <div className="h-4 bg-slate-200 rounded animate-pulse w-3/4"></div>
                  <div className="h-4 bg-slate-200 rounded animate-pulse w-1/2"></div>
                  <div className="h-8 bg-slate-200 rounded-xl animate-pulse"></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl py-24 text-center px-4">
              <Search size={48} className="mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-bold text-slate-800 mb-1">No products found</h3>
              <p className="text-slate-500 text-sm max-w-sm mx-auto">
                No active catalog items matched your filters or query. Try refining your parameters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {products.map(product => (
                <div
                  key={product._id}
                  className="bg-white border border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col group"
                >
                  {/* Image Container */}
                  <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={`https://sagarbhai-p-ware.onrender.com${product.images[0]}`}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-xs uppercase">
                        No Image
                      </div>
                    )}
                    <div className="absolute top-2 left-2 bg-indigo-950/90 text-white text-[10px] font-black px-2 py-1 rounded shadow-sm">
                      {product.code}
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
                        {product.category?.name || 'Category'}
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 mt-1">
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-2">
                        {product.description}
                      </p>
                    </div>

                    {/* Button grids */}
                    <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col gap-2">
                      <div className="flex gap-2">
                        <Link
                          to={`/product/${product._id}`}
                          className="flex-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1 transition-all"
                        >
                          <Eye size={14} /> View Details
                        </Link>
                      </div>

                      {/* Cart triggers */}
                      <button
                        onClick={() => {
                          addToOrderCart(product);
                          triggerSuccess(`Added ${product.name} to Order Cart`);
                        }}
                        className="w-full bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
                      >
                        <ShoppingCart size={14} /> Add to Order Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Icon helper
import { CheckCircle } from 'lucide-react';
