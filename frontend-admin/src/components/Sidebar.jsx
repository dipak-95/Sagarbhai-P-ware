import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FolderTree,
  Package,
  ClipboardList,
  Receipt,
  ShoppingCart,
  LogOut,
  ShieldCheck
} from 'lucide-react';

export default function Sidebar({ onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    if (onLogout) onLogout();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Users & Requests', path: '/users', icon: Users },
    { name: 'Categories', path: '/categories', icon: FolderTree },
    { name: 'Products Catalog', path: '/products', icon: Package },
    { name: 'Customer Inquiries', path: '/inquiries', icon: ClipboardList },
    { name: 'Quotations Management', path: '/quotations', icon: Receipt },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="w-64 bg-indigo-950 text-white flex flex-col min-h-screen sticky top-0 shadow-lg">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-indigo-900/60">
        <Link to="/" className="text-xl font-black tracking-wider flex items-center gap-1">
          <span>NEXUS</span>
          <span className="text-emerald-400 font-semibold text-[10px] uppercase border border-emerald-400/30 px-1 rounded bg-emerald-400/5">
            Admin
          </span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-xl transition-all ${
                active
                  ? 'bg-emerald-500 text-indigo-950 shadow-md font-black'
                  : 'text-indigo-200 hover:bg-indigo-900/50 hover:text-white'
              }`}
            >
              <IconComponent size={16} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout Footer */}
      <div className="p-4 border-t border-indigo-900/60">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-all text-left"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
