import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import {
  User as UserIcon,
  ClipboardList,
  FileText,
  ShieldAlert,
  ShoppingCart,
  Download,
  ShieldCheck,
  MapPin,
  Building,
  Phone,
  Mail,
  Calendar,
  ExternalLink
} from 'lucide-react';

export default function Dashboard() {
  const { user, loading, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      navigate('/login?redirect=' + encodeURIComponent(location.pathname));
    }
  }, [user, loading, navigate, location]);

  if (loading || !user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-4 text-slate-500 text-sm">Loading dashboard...</p>
      </div>
    );
  }

  // Active tab color helper
  const isLinkActive = (path) => {
    return location.pathname.endsWith(path);
  };

  const navLinkStyle = (path) => {
    return `flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-xl transition-all ${
      isLinkActive(path)
        ? 'bg-indigo-950 text-white shadow-md'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* --- Left Navigation --- */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm text-center">
            <div className="w-16 h-16 bg-indigo-950 text-white rounded-full flex items-center justify-center font-bold text-xl mx-auto shadow-inner shadow-indigo-800">
              {user.name.substring(0, 2).toUpperCase()}
            </div>
            <h3 className="mt-4 font-bold text-slate-900 leading-tight">{user.name}</h3>
            <p className="text-xs text-slate-500 mt-1">{user.organizationName}</p>
          </div>

          <nav className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
            <Link to="/dashboard/profile" className={navLinkStyle('profile')}>
              <UserIcon size={16} />
              <span>My Profile</span>
            </Link>
            <Link to="/dashboard/inquiries" className={navLinkStyle('inquiries')}>
              <ClipboardList size={16} />
              <span>My Order Requests</span>
            </Link>
            <Link to="/dashboard/quotations" className={navLinkStyle('quotations')}>
              <FileText size={16} />
              <span>My Quotations</span>
            </Link>
            <Link to="/dashboard/buyer-program" className={navLinkStyle('buyer-program')}>
              <ShieldCheck size={16} />
              <span>Become Authorized Buyer</span>
            </Link>
          </nav>
        </aside>

        {/* --- Right Content Window --- */}
        <main className="lg:col-span-9 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
          <Routes>
            <Route path="profile" element={<ProfileTab user={user} />} />
            <Route path="inquiries" element={<InquiriesTab />} />
            <Route path="quotations" element={<QuotationsTab />} />
            <Route path="buyer-program" element={<BuyerProgramTab user={user} refreshUser={refreshUser} />} />
            {/* Fallback to profile */}
            <Route path="*" element={<ProfileTab user={user} />} />
          </Routes>
        </main>

      </div>
    </div>
  );
}

// ==========================================
// SUB-TAB 1: Profile View
// ==========================================
function ProfileTab({ user }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-indigo-950">Business Profile</h2>
        <p className="text-xs text-slate-500 mt-0.5">Your registered corporate details</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex items-start gap-4">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Building size={18} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Company Name</span>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{user.organizationName}</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex items-start gap-4">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <MapPin size={18} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Location / City</span>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{user.city}</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex items-start gap-4">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Phone size={18} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mobile Number</span>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{user.mobile}</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex items-start gap-4">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Mail size={18} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Account status flag */}
      <div className="mt-8 border-t border-slate-100 pt-6">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Verification Tier</h4>
        {user.isAuthorizedBuyer ? (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl p-4 flex items-center gap-3">
            <ShieldCheck size={24} className="text-emerald-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold">Approved Authorized Buyer</p>
              <p className="text-xs text-emerald-600 mt-0.5">
                Your buyer code is <span className="font-mono font-black">{user.buyerCode}</span>. You can place direct orders in catalog checkout.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-100 text-amber-800 rounded-2xl p-4 flex items-center gap-3">
            <ShieldAlert size={24} className="text-amber-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold">Standard Buyer Tier</p>
              <p className="text-xs text-amber-600 mt-0.5">
                Apply for authorized status to unlock wholesale ordering capabilities directly from your cart.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// SUB-TAB 2: My Inquiries
// ==========================================
function InquiriesTab() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInquiry, setSelectedInquiry] = useState(null);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      const res = await api.get('/inquiries/my-inquiries');
      if (res.success) {
        setInquiries(res.data);
      }
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-indigo-950">My Order Requests</h2>
          <p className="text-xs text-slate-500 mt-0.5">Review your submitted wholesale order requests</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : inquiries.length === 0 ? (
        <div className="bg-slate-50 rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500 px-4">
          <ClipboardList size={36} className="mx-auto text-slate-300 mb-2" />
          <p className="text-sm">You haven't submitted any wholesale order requests yet.</p>
          <Link to="/catalog" className="text-indigo-650 text-indigo-600 font-bold hover:underline text-xs mt-1 block">Browse Catalog</Link>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                <th className="px-6 py-4">Inquiry Ref</th>
                <th className="px-6 py-4">Submitted Date</th>
                <th className="px-6 py-4 text-center">Items</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inquiries.map((inq) => (
                <tr key={inq._id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-mono font-bold text-slate-900">
                    INQ-{inq._id.toString().substring(18).toUpperCase()}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-center font-semibold text-slate-700">
                    {inq.items.length} items
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                        inq.status === 'pending'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-55 bg-emerald-50 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {inq.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setSelectedInquiry(inq)}
                      className="text-indigo-600 hover:text-indigo-800 font-semibold text-xs"
                    >
                      View details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl p-6 sm:p-8 max-h-[85vh] overflow-y-auto space-y-6 animate-in zoom-in-95 duration-150">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Inquiry Detail</h3>
                <p className="font-mono text-xs text-slate-400 mt-1">Ref: INQ-{selectedInquiry._id.toUpperCase()}</p>
              </div>
              <button
                onClick={() => setSelectedInquiry(null)}
                className="text-slate-400 hover:text-slate-650 font-black text-lg p-1"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs text-slate-500 bg-slate-50 p-4 rounded-2xl">
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[9px] tracking-wider">Submit Date</span>
                <p className="text-slate-700 font-medium mt-0.5">{new Date(selectedInquiry.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[9px] tracking-wider">Inquiry Status</span>
                <p className="text-slate-700 font-medium mt-0.5 capitalize">{selectedInquiry.status}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Inquired Products List</h4>
              <div className="border border-slate-150 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-150">
                      <th className="px-4 py-2.5">Product</th>
                      <th className="px-4 py-2.5 w-32">Catalog Code</th>
                      <th className="px-4 py-2.5 text-center w-24">Requested Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedInquiry.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 font-bold text-slate-900">
                          {item.product?.name || 'Deleted Product'}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-600">
                          {item.product?.code || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-center font-bold text-slate-800">
                          {item.quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedInquiry.status === 'quoted' && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 rounded-2xl text-xs flex items-center justify-between">
                <div>
                  <span className="font-bold block">Quotation is generated!</span>
                  <p className="mt-0.5">Please check the Quotations tab to download your pricing PDF sheet.</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedInquiry(null);
                    navigate('/dashboard/quotations');
                  }}
                  className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl"
                >
                  View Quote
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// SUB-TAB 3: My Quotations
// ==========================================
function QuotationsTab() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/quotations/my-quotations');
      if (res.success) {
        setQuotations(res.data);
      }
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-indigo-950">My Quotations</h2>
        <p className="text-xs text-slate-500 mt-0.5">Download signed wholesale commercial quotes</p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : quotations.length === 0 ? (
        <div className="bg-slate-50 rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500 px-4">
          <FileText size={36} className="mx-auto text-slate-300 mb-2" />
          <p className="text-sm">You haven't received any quotations yet.</p>
          <p className="text-xs text-slate-400 mt-1">Submit an order request first to receive price calculations.</p>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                <th className="px-6 py-4">Quote Ref</th>
                <th className="px-6 py-4">Inquiry Ref</th>
                <th className="px-6 py-4">Generate Date</th>
                <th className="px-6 py-4 text-right">Grand Total</th>
                <th className="px-6 py-4 text-center">Download PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quotations.map((quote) => (
                <tr key={quote._id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-mono font-bold text-slate-900 flex items-center gap-2">
                    <span>QT-{quote._id.toString().substring(18).toUpperCase()}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
                      (quote.categoryGroup || quote.inquiry?.categoryGroup) === 'Sanitary'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-purple-50 text-purple-700 border-purple-200'
                    }`}>
                      {quote.categoryGroup || quote.inquiry?.categoryGroup || 'General'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-500">
                    INQ-{quote.inquiry?._id ? quote.inquiry._id.toString().substring(18).toUpperCase() : 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(quote.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-indigo-950">
                    Rs. {quote.totalAmount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <a
                      href={`https://sagarbhai-p-ware.onrender.com${quote.pdfPath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors"
                      title="Open PDF Quotation"
                      download
                    >
                      <Download size={12} />
                      <span>PDF Sheet</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ==========================================
// SUB-TAB 4: Become Authorized Buyer Program
// ==========================================
function BuyerProgramTab({ user, refreshUser }) {
  const { applyForBuyer, buyerRequest } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleApply = async () => {
    setError('');
    setLoading(true);
    const res = await applyForBuyer();
    if (res.success) {
      setSuccess(true);
      await refreshUser();
    } else {
      setError(res.error || 'Failed to submit application');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-indigo-950">Authorized Buyer Program</h2>
        <p className="text-xs text-slate-500 mt-0.5">Unlock wholesale checkout capabilities</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-650 text-red-650 text-red-600 border border-red-100 rounded-xl px-4 py-3 text-xs font-semibold">
          {error}
        </div>
      )}

      {user.isAuthorizedBuyer ? (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <ShieldCheck size={28} className="text-emerald-600" />
            <h3 className="text-base font-bold">Verification Approved!</h3>
          </div>
          <p className="text-xs leading-relaxed text-emerald-700">
            You are a verified business purchaser. The system has automatically generated a unique Buyer Code.
          </p>
          <div className="bg-white/80 border border-emerald-200/50 rounded-xl p-4 inline-block">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Your Buyer Code</span>
            <span className="text-lg font-mono font-black text-slate-900 tracking-wider">{user.buyerCode}</span>
          </div>
          <p className="text-[10px] text-slate-500">
            * Use this code for commercial logistics references. Order Placement is now active in your Cart.
          </p>
        </div>
      ) : buyerRequest?.status === 'pending' ? (
        <div className="bg-amber-50 border border-amber-100 text-amber-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-amber-55 bg-amber-500 rounded-full animate-ping"></div>
            <h3 className="text-sm font-bold">Application Under Review</h3>
          </div>
          <p className="text-xs leading-relaxed text-amber-700">
            Your Authorized Buyer request has been submitted to administrator. We will review your organization details ({user.organizationName}, {user.city}) and verify.
          </p>
          <p className="text-[10px] text-slate-500 mt-2">Submitted on {new Date(buyerRequest.createdAt).toLocaleDateString()}</p>
        </div>
      ) : buyerRequest?.status === 'rejected' ? (
        <div className="bg-red-50 border border-red-100 text-red-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <ShieldAlert size={28} className="text-red-650 text-red-650 text-red-600" />
            <h3 className="text-sm font-bold">Application Denied</h3>
          </div>
          <p className="text-xs leading-relaxed text-red-700">
            Your application was rejected by admin. Reason: {buyerRequest.adminNotes || 'Verification failed.'}
          </p>
          <button
            onClick={handleApply}
            disabled={loading}
            className="bg-indigo-950 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md"
          >
            Re-submit request
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Why become an Authorized Buyer?</h3>
            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <ShieldCheck size={14} className="text-emerald-500 mt-0.5" />
                <span><strong>Direct checkout:</strong> Skip quotation steps for standard items and submit orders immediately.</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck size={14} className="text-emerald-500 mt-0.5" />
                <span><strong>Prioritized Dispatch:</strong> Orders placed with buyer codes receive premium queue prioritization.</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck size={14} className="text-emerald-500 mt-0.5" />
                <span><strong>Business Account:</strong> Gain access to invoice tracking logs and customizable credit terms.</span>
              </li>
            </ul>
          </div>

          <div className="bg-indigo-950 text-white rounded-2xl p-6 text-center space-y-4">
            <h4 className="text-sm font-bold text-indigo-200">Confirm Organization Details</h4>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              Your application will submit details: <strong>{user.organizationName}</strong>, located at <strong>{user.city}</strong>.
            </p>
            <button
              onClick={handleApply}
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-400 text-indigo-950 font-bold text-xs px-8 py-3.5 rounded-xl shadow-lg transition-all inline-block"
            >
              {loading ? 'Submitting...' : 'Apply for Buyer Code'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// SUB-TAB 5: My Orders (Authorized Buyers)
// ==========================================
function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders/my-orders');
      if (res.success) {
        setOrders(res.data);
      }
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusStyle = (status) => {
    const defaultStyle = 'bg-slate-55 bg-slate-50 text-slate-600 border-slate-200';
    const mapping = {
      'Pending': 'bg-amber-50 text-amber-700 border-amber-200',
      'Approved': 'bg-emerald-55 bg-emerald-50 text-emerald-800 border-emerald-200',
      'Processing': 'bg-blue-50 text-blue-700 border-blue-200',
      'Dispatched': 'bg-purple-50 text-purple-700 border-purple-200',
      'Delivered': 'bg-emerald-600 text-white border-transparent',
      'Cancelled': 'bg-red-50 text-red-700 border-red-200'
    };
    return `inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${mapping[status] || defaultStyle}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-indigo-950">My Wholesale Orders</h2>
        <p className="text-xs text-slate-500 mt-0.5">Track shipping statuses of direct checkout purchases</p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-slate-50 rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500 px-4">
          <ShoppingCart size={36} className="mx-auto text-slate-300 mb-2" />
          <p className="text-sm">You haven't submitted any checkout orders yet.</p>
          <Link to="/catalog" className="text-indigo-650 text-indigo-600 font-bold hover:underline text-xs mt-1 block">Go to Catalogue</Link>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                <th className="px-6 py-4">Order Ref</th>
                <th className="px-6 py-4">Order Date</th>
                <th className="px-6 py-4 text-center">Items</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((ord) => (
                <tr key={ord._id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-mono font-bold text-slate-900">
                    ORD-{ord._id.toString().substring(18).toUpperCase()}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(ord.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-center font-semibold text-slate-700">
                    {ord.items.reduce((acc, it) => acc + it.quantity, 0)} items
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={getStatusStyle(ord.status)}>{ord.status.toUpperCase()}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="text-indigo-600 hover:text-indigo-800 font-semibold text-xs"
                    >
                      Track order
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl p-6 sm:p-8 max-h-[85vh] overflow-y-auto space-y-6 animate-in zoom-in-95 duration-150">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Order Tracking Detail</h3>
                <p className="font-mono text-xs text-slate-400 mt-1">Ref: ORD-{selectedOrder._id.toUpperCase()}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-650 font-black text-lg p-1"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs text-slate-500 bg-slate-50 p-4 rounded-2xl">
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[9px] tracking-wider">Order Date</span>
                <p className="text-slate-700 font-medium mt-0.5">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[9px] tracking-wider">Current Status</span>
                <p className="text-slate-700 font-bold mt-0.5 capitalize">{selectedOrder.status}</p>
              </div>
            </div>

            {selectedOrder.adminNotes && (
              <div className="bg-blue-50/50 border border-blue-100 text-blue-800 p-4 rounded-2xl text-xs space-y-1">
                <span className="font-bold block uppercase text-[9px] tracking-wider text-blue-500">Administrator Remarks</span>
                <p className="text-slate-700 leading-relaxed">{selectedOrder.adminNotes}</p>
              </div>
            )}

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Products list</h4>
              <div className="border border-slate-150 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-150">
                      <th className="px-4 py-2.5">Product</th>
                      <th className="px-4 py-2.5 w-32">Catalog Code</th>
                      <th className="px-4 py-2.5 text-center w-24">Ordered Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedOrder.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 font-bold text-slate-900">
                          {item.product?.name || 'Deleted Product'}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-650">
                          {item.product?.code || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-center font-bold text-slate-800">
                          {item.quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
