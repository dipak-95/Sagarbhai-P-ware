import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Search, ShieldAlert, ShieldCheck, Trash2, Ban, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('requests');
  
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Admin notes state for approval/rejection modal
  const [notesModal, setNotesModal] = useState({ open: false, type: '', reqId: '', notes: '' });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/users?search=${encodeURIComponent(search)}`);
      if (res.success) setUsers(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch user list');
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get('/buyer-requests');
      if (res.success) setRequests(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch buyer requests');
    } finally {
      setLoading(false);
    }
  };

  // Fetch based on active tab
  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else {
      fetchRequests();
    }
  }, [activeTab, search]);

  const triggerFeedback = (msg) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleBlockToggle = async (userId) => {
    if (!window.confirm('Are you sure you want to change this user\'s block status?')) return;
    
    try {
      setActionLoading(true);
      const res = await api.put(`/users/${userId}/block`, {});
      if (res.success) {
        triggerFeedback(res.message);
        fetchUsers();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('CRITICAL: Are you sure you want to permanently delete this user account? This cannot be undone.')) return;

    try {
      setActionLoading(true);
      const res = await api.delete(`/users/${userId}`);
      if (res.success) {
        triggerFeedback('User deleted successfully');
        fetchUsers();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const submitBuyerRequestAction = async () => {
    const { type, reqId, notes } = notesModal;
    setNotesModal({ open: false, type: '', reqId: '', notes: '' });
    
    try {
      setActionLoading(true);
      const url = `/buyer-requests/${reqId}/${type}`;
      const res = await api.put(url, { adminNotes: notes });
      if (res.success) {
        triggerFeedback(
          type === 'approve'
            ? `Request approved! Buyer Code: ${res.buyerCode}`
            : 'Request rejected.'
        );
        fetchRequests();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {feedbackMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle className="text-emerald-400" size={18} />
          <span className="text-sm font-semibold">{feedbackMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 text-red-650 text-red-655 text-red-600 border border-red-100 rounded-xl px-4 py-3 text-xs font-semibold flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="font-bold text-sm">&times;</button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-indigo-950">Users & Requests</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage customer directory accounts and verify buyer authorizations</p>
        </div>

        {/* Tab switch buttons */}
        <div className="flex border border-slate-200 bg-white p-1 rounded-xl shadow-sm self-start">
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'requests' ? 'bg-indigo-950 text-white shadow-sm' : 'text-slate-655 text-slate-600 hover:text-slate-900'
            }`}
          >
            Buyer Requests
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'users' ? 'bg-indigo-950 text-white shadow-sm' : 'text-slate-655 text-slate-600 hover:text-slate-900'
            }`}
          >
            Customer Directory
          </button>
        </div>
      </div>

      {/* SEARCH BOX FOR DIRECTORY TAB */}
      {activeTab === 'users' && (
        <div className="relative max-w-md w-full shadow-sm bg-white border border-slate-200 rounded-xl overflow-hidden">
          <input
            type="text"
            placeholder="Search by name, email, company, code, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-4 pr-10 py-3 text-xs focus:outline-none"
          />
          <Search className="absolute right-3 top-3.5 text-slate-400" size={16} />
        </div>
      )}

      {/* MAIN DATA TABLES */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : activeTab === 'requests' ? (
        // --- Buyer Requests Table ---
        requests.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500">
            <ShieldCheck size={36} className="mx-auto text-slate-300 mb-2" />
            <p className="text-xs">No Authorized Buyer requests submitted yet.</p>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                  <th className="px-6 py-4">Customer Details</th>
                  <th className="px-6 py-4">Organization / City</th>
                  <th className="px-6 py-4">Apply Date</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map(req => (
                  <tr key={req._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">{req.user?.name || 'Unknown User'}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{req.user?.email} | Mobile: {req.user?.mobile}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <p className="font-semibold">{req.user?.organizationName}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{req.user?.city}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold capitalize ${
                          req.status === 'pending'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : req.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {req.status === 'pending' ? (
                        <>
                          <button
                            onClick={() => setNotesModal({ open: true, type: 'approve', reqId: req._id, notes: 'Approved' })}
                            className="bg-emerald-55 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-bold px-3 py-1.5 rounded-lg text-[10px] transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => setNotesModal({ open: true, type: 'reject', reqId: req._id, notes: 'Details invalid' })}
                            className="bg-red-50 text-red-755 text-red-700 hover:bg-red-100 border border-red-200 font-bold px-3 py-1.5 rounded-lg text-[10px] transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      ) : req.status === 'approved' && req.user?.buyerCode ? (
                        <span className="text-[10px] font-mono font-bold text-slate-500">
                          Code: {req.user.buyerCode}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">No action</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        // --- Customer Directory Table ---
        users.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500">
            <Ban size={36} className="mx-auto text-slate-300 mb-2" />
            <p className="text-xs font-semibold">No registered users matched your query.</p>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                  <th className="px-6 py-4">Customer Details</th>
                  <th className="px-6 py-4">Organization / Location</th>
                  <th className="px-6 py-4 text-center">Buyer Tier</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(customer => (
                  <tr key={customer._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">{customer.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{customer.email} | Mobile: {customer.mobile}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-655 text-slate-600">
                      <p className="font-semibold">{customer.organizationName}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{customer.city}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {customer.isAuthorizedBuyer ? (
                        <span className="inline-flex flex-col items-center">
                          <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[9px] font-bold border border-emerald-100">
                            Approved Buyer
                          </span>
                          <span className="text-[9px] font-mono font-black text-slate-655 mt-1 block">
                            {customer.buyerCode}
                          </span>
                        </span>
                      ) : (
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[9px] font-bold border border-slate-200">
                          Standard
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {customer.isBlocked ? (
                        <span className="bg-red-50 text-red-700 px-2.5 py-1 rounded-full text-[10px] font-bold border border-red-100">
                          Blocked
                        </span>
                      ) : (
                        <span className="bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-full text-[10px] font-bold border border-emerald-100">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleBlockToggle(customer._id)}
                        className={`p-2 rounded-lg transition-colors border ${
                          customer.isBlocked
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200'
                            : 'bg-amber-50 text-amber-705 text-amber-700 hover:bg-amber-100 border-amber-200'
                        }`}
                        title={customer.isBlocked ? 'Unblock user' : 'Block user'}
                      >
                        <Ban size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(customer._id)}
                        className="bg-red-50 text-red-755 text-red-700 border border-red-200 hover:bg-red-100 p-2 rounded-lg transition-colors"
                        title="Delete user profile"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Approval/Rejection Notes Modal */}
      {notesModal.open && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5 capitalize">
              {notesModal.type === 'approve' ? <ShieldCheck className="text-emerald-500" /> : <AlertTriangle className="text-red-550" />}
              <span>{notesModal.type} Buyer Application</span>
            </h3>
            
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Admin Remarks / Reason
              </label>
              <textarea
                rows="3"
                value={notesModal.notes}
                onChange={(e) => setNotesModal({ ...notesModal, notes: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="e.g. Details verified against GST registry"
              />
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setNotesModal({ open: false, type: '', reqId: '', notes: '' })}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={submitBuyerRequestAction}
                className={`text-white text-xs font-semibold px-4 py-2 rounded-lg ${
                  notesModal.type === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-650 hover:bg-red-700'
                }`}
              >
                Confirm {notesModal.type}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
