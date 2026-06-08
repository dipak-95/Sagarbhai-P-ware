import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { ShoppingCart, CheckCircle, Eye, Edit3 } from 'lucide-react';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  // Detail & Status update Modal States
  const [detailModal, setDetailModal] = useState({ open: false, order: null });
  const [statusModal, setStatusModal] = useState({ open: false, orderId: '', status: '', notes: '' });
  const [submittingStatus, setSubmittingStatus] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders');
      if (res.success) {
        setOrders(res.data);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const triggerFeedback = (msg) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const openStatusModal = (ord) => {
    setStatusModal({
      open: true,
      orderId: ord._id,
      status: ord.status,
      notes: ord.adminNotes || ''
    });
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmittingStatus(true);

    try {
      const { orderId, status, notes } = statusModal;
      const res = await api.put(`/orders/${orderId}/status`, {
        status,
        adminNotes: notes
      });

      if (res.success) {
        triggerFeedback(`Order status updated to ${status}`);
        setStatusModal({ open: false, orderId: '', status: '', notes: '' });
        setDetailModal({ open: false, order: null });
        fetchOrders();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update order status');
    } finally {
      setSubmittingStatus(false);
    }
  };

  const getStatusStyle = (status) => {
    const defaultStyle = 'bg-slate-55 bg-slate-50 text-slate-655 border-slate-205 border';
    const mapping = {
      'Pending': 'bg-amber-50 text-amber-700 border-amber-200 border',
      'Approved': 'bg-emerald-50 text-emerald-800 border-emerald-200 border',
      'Processing': 'bg-blue-50 text-blue-700 border-blue-200 border',
      'Dispatched': 'bg-purple-50 text-purple-700 border-purple-200 border',
      'Delivered': 'bg-emerald-600 text-white border-transparent border',
      'Cancelled': 'bg-red-50 text-red-700 border-red-200 border'
    };
    return `inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold ${mapping[status] || defaultStyle}`;
  };

  const filteredOrders = statusFilter 
    ? orders.filter(ord => ord.status.toLowerCase() === statusFilter.toLowerCase())
    : orders;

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
        <div className="bg-red-50 text-red-655 text-red-755 text-red-700 border border-red-100 rounded-xl px-4 py-3 text-xs font-semibold flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="font-bold text-sm">&times;</button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-indigo-950">Wholesale Orders</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage trade buyers order pipelines and delivery schedules</p>
        </div>

        {/* Filter dropdown */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white border border-slate-200 text-slate-705 text-xs font-bold rounded-xl px-4 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 self-start"
        >
          <option value="">All Orders</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="processing">Processing</option>
          <option value="dispatched">Dispatched</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders list table */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500">
          <ShoppingCart size={36} className="mx-auto text-slate-300 mb-2" />
          <p className="text-xs font-semibold">No orders registered under this filter.</p>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                <th className="px-6 py-4">Order Ref</th>
                <th className="px-6 py-4">Customer Details</th>
                <th className="px-6 py-4">Buyer Code</th>
                <th className="px-6 py-4">Order Date</th>
                <th className="px-6 py-4 text-center">Items Qty</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map(ord => (
                <tr key={ord._id} className="hover:bg-slate-50/50 transition-colors">
                  {/* Order Ref */}
                  <td className="px-6 py-4 font-mono font-bold text-slate-900">
                    ORD-{ord._id.toString().substring(18).toUpperCase()}
                  </td>

                  {/* Customer details */}
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{ord.user?.name || 'Deleted Account'}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {ord.user?.organizationName} ({ord.user?.city})
                    </p>
                  </td>

                  {/* Buyer code */}
                  <td className="px-6 py-4 font-mono font-bold text-emerald-600">{ord.user?.buyerCode || 'N/A'}</td>

                  {/* Date */}
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(ord.createdAt).toLocaleDateString()}
                  </td>

                  {/* Total item count */}
                  <td className="px-6 py-4 text-center font-bold text-slate-700">
                    {ord.items.reduce((acc, it) => acc + it.quantity, 0)} items
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 text-center">
                    <span className={getStatusStyle(ord.status)}>{ord.status.toUpperCase()}</span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => setDetailModal({ open: true, order: ord })}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 p-2 rounded-lg transition-colors inline-block"
                      title="View order details"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      onClick={() => openStatusModal(ord)}
                      className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-150 text-indigo-750 text-indigo-700 p-2 rounded-lg transition-colors inline-block"
                      title="Update pipeline status"
                    >
                      <Edit3 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDER DETAIL MODAL */}
      {detailModal.open && detailModal.order && (
        <div className="fixed inset-0 bg-slate-900/60 z-40 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl p-6 sm:p-8 max-h-[85vh] overflow-y-auto space-y-6">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Wholesale Order Details</h3>
                <p className="font-mono text-[10px] text-slate-400 mt-1">Ref: ORD-{detailModal.order._id.toUpperCase()}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailModal({ open: false, order: null })}
                className="text-slate-400 hover:text-slate-655 text-lg p-1"
              >
                &times;
              </button>
            </div>

            {/* Customer profiling snapshot */}
            <div className="bg-slate-50 rounded-2xl p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[8px] tracking-wider">Company</span>
                <p className="font-semibold text-slate-900 mt-0.5 truncate">{detailModal.order.user?.organizationName || 'N/A'}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[8px] tracking-wider">Purchaser Name</span>
                <p className="font-semibold text-slate-900 mt-0.5 truncate">{detailModal.order.user?.name || 'N/A'}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[8px] tracking-wider">Buyer Code</span>
                <p className="font-mono font-bold text-emerald-600 mt-0.5">{detailModal.order.user?.buyerCode || 'N/A'}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[8px] tracking-wider">Mobile Number</span>
                <p className="font-semibold text-slate-900 mt-0.5">{detailModal.order.user?.mobile || 'N/A'}</p>
              </div>
            </div>

            {detailModal.order.adminNotes && (
              <div className="bg-indigo-50 border border-indigo-100 text-indigo-800 p-4 rounded-2xl text-xs space-y-1">
                <span className="font-bold block uppercase text-[9px] tracking-wider text-indigo-500">Pipeline Notes</span>
                <p className="text-slate-700 leading-relaxed">{detailModal.order.adminNotes}</p>
              </div>
            )}

            {/* Inquired items table */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Products checkout list
              </label>
              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-150">
                      <th className="px-4 py-2.5">Product Name</th>
                      <th className="px-4 py-2.5 w-36">Catalog Code</th>
                      <th className="px-4 py-2.5 text-center w-28">Ordered Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {detailModal.order.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 font-bold text-slate-900">
                          {item.product?.name || 'Deleted Product'}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-500">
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

            {/* Actions panel */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDetailModal({ open: false, order: null })}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Close Window
              </button>
              <button
                type="button"
                onClick={() => openStatusModal(detailModal.order)}
                className="bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1 shadow-sm"
              >
                Update pipeline status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PIPELINE STATUS UPDATE MODAL */}
      {statusModal.open && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <form
            onSubmit={handleStatusSubmit}
            className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-bold text-slate-900 text-base">Update Order Status</h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Pipeline Status *
                </label>
                <select
                  value={statusModal.status}
                  onChange={(e) => setStatusModal({ ...statusModal, status: e.target.value })}
                  className="w-full bg-slate-55 bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Processing">Processing</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Admin Remarks / Shipping Notes
                </label>
                <textarea
                  rows="3"
                  value={statusModal.notes}
                  onChange={(e) => setStatusModal({ ...statusModal, notes: e.target.value })}
                  placeholder="e.g. Dispatched via Fedex. Tracking Ref: FDX-98981"
                  className="w-full bg-slate-55 bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setStatusModal({ open: false, orderId: '', status: '', notes: '' })}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingStatus}
                className="bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center justify-center"
              >
                {submittingStatus ? 'Saving...' : 'Save Status'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
