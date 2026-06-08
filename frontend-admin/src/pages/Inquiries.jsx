import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { ClipboardList, Plus, FileText, CheckCircle, Eye, Calculator } from 'lucide-react';

export default function Inquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  // Detail Modal & Pricing Modal States
  const [detailModal, setDetailModal] = useState({ open: false, inq: null });
  const [quoteModal, setQuoteModal] = useState({ open: false, inq: null, items: [], terms: '' });
  const [submittingQuote, setSubmittingQuote] = useState(false);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      const url = statusFilter ? `/inquiries?status=${statusFilter}` : '/inquiries';
      const res = await api.get(url);
      if (res.success) setInquiries(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch inquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, [statusFilter]);

  const triggerFeedback = (msg) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Open the pricing quote modal from details or direct
  const openQuoteModal = (inq) => {
    // Map inquiry items to quote items form structure: { product: id, name: string, code: string, quantity: number, unitPrice: number }
    const quoteItems = inq.items.map(item => ({
      product: item.product?._id || '',
      name: item.product?.name || 'Deleted Product',
      code: item.product?.code || 'N/A',
      quantity: item.quantity,
      unitPrice: 0 // Admin will fill this
    }));

    const defaultTerms = `1. Validity: This quotation is valid for 30 days from the date of issue.
2. Delivery: Expected delivery within 7-10 working days after confirmation.
3. Payment: 50% advance along with purchase order, balance upon delivery.
4. Taxes: GST as applicable will be added extra.`;

    setQuoteModal({
      open: true,
      inq,
      items: quoteItems,
      terms: defaultTerms
    });
  };

  const handlePriceChange = (idx, price) => {
    const parsedPrice = parseFloat(price) || 0;
    setQuoteModal(prev => {
      const newItems = prev.items.map((item, i) =>
        i === idx ? { ...item, unitPrice: parsedPrice } : item
      );
      return { ...prev, items: newItems };
    });
  };

  const calculateGrandTotal = () => {
    return quoteModal.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
  };

  const submitQuotation = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmittingQuote(true);

    const hasZeroPrices = quoteModal.items.some(item => item.unitPrice <= 0);
    if (hasZeroPrices) {
      if (!window.confirm('WARNING: One or more products have a unit price of 0. Do you want to proceed?')) {
        setSubmittingQuote(false);
        return;
      }
    }

    try {
      const payload = {
        inquiryId: quoteModal.inq._id,
        items: quoteModal.items.map(item => ({
          product: item.product,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        })),
        termsAndConditions: quoteModal.terms
      };

      const res = await api.post('/quotations', payload);
      if (res.success) {
        triggerFeedback('Quotation PDF generated and saved successfully!');
        setQuoteModal({ open: false, inq: null, items: [], terms: '' });
        setDetailModal({ open: false, inq: null });
        fetchInquiries();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Quotation generation failed');
    } finally {
      setSubmittingQuote(false);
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
        <div className="bg-red-50 text-red-655 text-red-700 border border-red-100 rounded-xl px-4 py-3 text-xs font-semibold flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="font-bold text-sm">&times;</button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-indigo-950">Customer Inquiries</h1>
          <p className="text-xs text-slate-500 mt-0.5">Review catalog inquiry submissions and generate quotations</p>
        </div>

        {/* Filter dropdown */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl px-4 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 self-start"
        >
          <option value="">All Inquiries</option>
          <option value="pending">Pending review</option>
          <option value="quoted">Quoted</option>
        </select>
      </div>

      {/* Inquiries list table */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : inquiries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500">
          <ClipboardList size={36} className="mx-auto text-slate-300 mb-2" />
          <p className="text-xs font-semibold">No inquiries match the current status filter.</p>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                <th className="px-6 py-4">Inquiry Ref</th>
                <th className="px-6 py-4">Customer / Organization</th>
                <th className="px-6 py-4">Inquiry Date</th>
                <th className="px-6 py-4 text-center">Items Count</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inquiries.map(inq => (
                <tr key={inq._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-slate-900">
                    INQ-{inq._id.toString().substring(18).toUpperCase()}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{inq.customerDetails?.name || inq.user?.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {inq.customerDetails?.organizationName || inq.user?.organizationName} ({inq.customerDetails?.city || inq.user?.city})
                    </p>
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-slate-700">
                    {inq.items.length} items
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold capitalize border ${
                        inq.status === 'pending'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => setDetailModal({ open: true, inq })}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 p-2 rounded-lg transition-colors inline-block"
                      title="Open inquiry details"
                    >
                      <Eye size={14} />
                    </button>
                    {inq.status === 'pending' && (
                      <button
                        onClick={() => openQuoteModal(inq)}
                        className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 p-2 rounded-lg transition-colors inline-block"
                        title="Calculate prices and generate PDF quotation"
                      >
                        <Plus size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* INQUIRY DETAIL MODAL */}
      {detailModal.open && detailModal.inq && (
        <div className="fixed inset-0 bg-slate-900/60 z-40 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl p-6 sm:p-8 max-h-[85vh] overflow-y-auto space-y-6">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-base">Customer Inquiry Details</h3>
                </div>
                <p className="font-mono text-[10px] text-slate-400 mt-1">Ref: INQ-{detailModal.inq._id.toUpperCase()}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailModal({ open: false, inq: null })}
                className="text-slate-400 hover:text-slate-655 text-lg p-1"
              >
                &times;
              </button>
            </div>

            {/* Customer profiling snapshot */}
            <div className="bg-slate-50 rounded-2xl p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[8px] tracking-wider">Company</span>
                <p className="font-semibold text-slate-900 mt-0.5 truncate">{detailModal.inq.customerDetails?.organizationName || 'N/A'}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[8px] tracking-wider">Purchaser Name</span>
                <p className="font-semibold text-slate-900 mt-0.5 truncate">{detailModal.inq.customerDetails?.name || 'N/A'}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[8px] tracking-wider">Contact mobile</span>
                <p className="font-semibold text-slate-900 mt-0.5">{detailModal.inq.customerDetails?.mobile || 'N/A'}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[8px] tracking-wider">Purchaser City</span>
                <p className="font-semibold text-slate-900 mt-0.5 truncate">{detailModal.inq.customerDetails?.city || 'N/A'}</p>
              </div>
            </div>

            {/* Inquired items table */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Requested items list
              </label>
              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-150">
                      <th className="px-4 py-2.5">Product Details</th>
                      <th className="px-4 py-2.5 w-36">Catalog Code</th>
                      <th className="px-4 py-2.5 text-center w-28">Requested Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {detailModal.inq.items.map((item, idx) => (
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
                onClick={() => setDetailModal({ open: false, inq: null })}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Close Window
              </button>
              {detailModal.inq.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => openQuoteModal(detailModal.inq)}
                  className="bg-emerald-500 hover:bg-emerald-600 text-indigo-950 text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1 shadow-sm shadow-emerald-500/10"
                >
                  <Calculator size={14} /> Calculate Price & Quote
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CALCULATOR / PRICE QUOTE FORM MODAL */}
      {quoteModal.open && quoteModal.inq && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <form
            onSubmit={submitQuotation}
            className="bg-white border border-slate-200 rounded-3xl w-full max-w-3xl p-6 sm:p-8 shadow-2xl my-8 space-y-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Calculate pricing & Quotation</h3>
                <p className="text-[10px] text-slate-400 mt-1">
                  Assign unit rates for client: {quoteModal.inq.customerDetails?.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuoteModal({ open: false, inq: null, items: [], terms: '' })}
                className="text-slate-400 hover:text-slate-655 text-lg p-1"
              >
                &times;
              </button>
            </div>

            {/* Items pricing table input */}
            <div className="space-y-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Product Items Pricing Grid
              </label>
              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-150">
                      <th className="px-4 py-3">Product Name</th>
                      <th className="px-4 py-3 w-24 text-center">Qty</th>
                      <th className="px-4 py-3 w-36 text-right">Unit Price (Rs.) *</th>
                      <th className="px-4 py-3 w-36 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {quoteModal.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-slate-900">{item.name}</p>
                          <p className="text-[9px] font-mono text-slate-400 mt-0.5">Code: {item.code}</p>
                        </td>
                        <td className="px-4 py-3.5 text-center font-bold text-slate-800">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            placeholder="0.00"
                            value={item.unitPrice || ''}
                            onChange={(e) => handlePriceChange(idx, e.target.value)}
                            className="w-24 bg-slate-50 border border-slate-200 text-slate-900 text-right text-xs font-bold rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                          />
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-slate-800">
                          Rs. {(item.quantity * item.unitPrice).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Calculations total banner */}
            <div className="flex justify-between items-center bg-slate-55 bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Grand Total Calculation</span>
              <span className="text-base font-black text-indigo-950">Rs. {calculateGrandTotal().toFixed(2)}</span>
            </div>

            {/* Terms and conditions */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Quotation Terms & Conditions
              </label>
              <textarea
                rows="4"
                value={quoteModal.terms}
                onChange={(e) => setQuoteModal({ ...quoteModal, terms: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Include custom dispatch or payment terms..."
              />
            </div>

            {/* Submit actions */}
            <div className="flex gap-3 justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setQuoteModal({ open: false, inq: null, items: [], terms: '' })}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingQuote}
                className="bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-semibold px-6 py-2.5 rounded-lg flex items-center justify-center gap-1.5 shadow-md shadow-indigo-900/10"
              >
                {submittingQuote ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <FileText size={14} />
                    <span>Generate & Send PDF Quote</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
