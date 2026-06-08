import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Description */}
          <div className="md:col-span-2">
            <span className="text-xl font-black tracking-wider text-white">NEXUS <span className="text-emerald-400 font-normal text-xs px-1.5 py-0.5 border border-emerald-400/30 rounded bg-emerald-400/5">B2B</span></span>
            <p className="mt-4 text-sm max-w-sm">
              Nexus B2B is a professional, closed-pricing bulk catalog platform designed for verified businesses. Browse specifications, request custom quotes, and order directly once approved.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Explore</h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link to="/catalog" className="hover:text-white transition-colors">Product Catalog</Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">Inquiry Cart</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">Customer Login</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Support</h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li>Phone: +91 98765 43210</li>
              <li>Email: sales@nexusb2b.com</li>
              <li>Address: HQ Corporate Office, Mumbai, IN</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 text-center text-xs">
          <p>&copy; {new Date().getFullYear()} Nexus B2B Solutions. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
