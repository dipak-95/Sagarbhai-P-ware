import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, ClipboardList, LogOut, User as UserIcon, Search, ShieldCheck } from 'lucide-react';

export default function Header() {
  const { user, logout } = useAuth();
  const { inquiryCart, orderCart } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-black tracking-wider text-indigo-950 flex items-center gap-1">
              <span>NEXUS</span>
              <span className="text-emerald-500 font-medium text-sm border border-emerald-500/30 px-1.5 py-0.5 rounded-md bg-emerald-500/5">B2B</span>
            </Link>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-8 relative">
            <input
              type="text"
              placeholder="Search products, catalog codes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm rounded-full pl-4 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
            <button type="submit" className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
              <Search size={16} />
            </button>
          </form>

          {/* Right Navigation */}
          <nav className="flex items-center gap-6">
            <Link to="/catalog" className="text-slate-600 hover:text-slate-900 text-sm font-medium transition-colors">
              Browse Catalog
            </Link>

            {/* Cart Buttons */}
            <div className="flex items-center gap-4">
              {/* Order Cart */}
              <Link to="/cart" className="relative p-2 text-slate-600 hover:text-indigo-650 hover:text-indigo-600 transition-colors" title="Order Cart">
                <ShoppingCart size={22} />
                {orderCart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                    {orderCart.length}
                  </span>
                )}
              </Link>
            </div>

            {/* Profile Dropdown or Login / Register */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 focus:outline-none"
                >
                  <div className="w-9 h-9 rounded-full bg-indigo-950 text-white flex items-center justify-center font-bold text-sm shadow-inner shadow-indigo-800">
                    {user.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-semibold text-slate-900 leading-tight">{user.name}</p>
                    {user.isAuthorizedBuyer ? (
                      <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                        <ShieldCheck size={10} /> {user.buyerCode}
                      </p>
                    ) : (
                      <p className="text-[10px] text-slate-500">Buyer Account</p>
                    )}
                  </div>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    
                    <Link
                      to="/dashboard/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <UserIcon size={16} />
                      <span>My Profile</span>
                    </Link>

                    <Link
                      to="/dashboard/inquiries"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <ClipboardList size={16} />
                      <span>My Inquiries</span>
                    </Link>

                    <Link
                      to="/dashboard/quotations"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <ClipboardList size={16} />
                      <span>My Quotations</span>
                    </Link>



                    <Link
                      to="/dashboard/buyer-program"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-emerald-600 hover:bg-slate-50 font-medium border-t border-slate-100 transition-colors"
                    >
                      <ShieldCheck size={16} />
                      <span>Authorized Buyer Info</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 border-t border-slate-100 transition-colors text-left"
                    >
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-slate-700 hover:text-slate-900 text-sm font-medium transition-colors">
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-950 hover:bg-indigo-900 text-white text-sm font-medium px-4 py-2 rounded-full shadow-md hover:shadow-lg transition-all"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
