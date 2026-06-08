import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Receipt, Download, Share2, Mail, Phone, CheckCircle, ExternalLink } from 'lucide-react';

export default function Quotations() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const [shareModal, setShareModal] = useState({ open: false, quote: null });

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/quotations');
      if (res.success) setQuotations(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch quotations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  const triggerFeedback = (msg) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // WhatsApp share link generator
  const getWhatsAppShareUrl = (quote) => {
    const text = encodeURIComponent(
      `Dear customer, we have generated your requested quotation (Ref: QT-${quote._id.toString().substring(18).toUpperCase()}). Grand Total: Rs. ${quote.totalAmount.toFixed(2)}. Download PDF here: https://sagarbhai-p-ware.onrender.com${quote.pdfPath}`
    );
    return `https://api.whatsapp.com/send?text=${text}`;
  };

  // Email share link generator
  const getEmailShareUrl = (quote) => {
    const subject = encodeURIComponent(`Quotation Reference QT-${quote._id.toString().substring(18).toUpperCase()}`);
    const body = encodeURIComponent(
      `Dear Customer,

We have prepared and generated the quotation for your recent catalog inquiry.
Quotation Ref: QT-${quote._id.toString().substring(18).toUpperCase()}
Grand Total: Rs. ${quote.totalAmount.toFixed(2)}

Please review the attached invoice breakdown by downloading the signed PDF quotation:
https://sagarbhai-p-ware.onrender.com${quote.pdfPath}

Best regards,
Sales Department
Nexus B2B Solutions Private Limited`
    );
    return `mailto:${quote.user?.email || ''}?subject=${subject}&body=${body}`;
  };

  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url);
    triggerFeedback('Quote download link copied to clipboard!');
    setShareModal({ open: false, quote: null });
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
      <div>
        <h1 className="text-2xl font-black text-indigo-950">Quotations Management</h1>
        <p className="text-xs text-slate-500 mt-0.5">Track generated business quotations and share assets externally</p>
      </div>

      {/* Quotations list table */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : quotations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500">
          <Receipt size={36} className="mx-auto text-slate-300 mb-2" />
          <p className="text-xs font-semibold">No quotations have been generated yet.</p>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                <th className="px-6 py-4">Quote Ref</th>
                <th className="px-6 py-4">Customer Details</th>
                <th className="px-6 py-4">Date Created</th>
                <th className="px-6 py-4 text-right">Grand Total</th>
                <th className="px-6 py-4 text-center">PDF Asset</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quotations.map(quote => (
                <tr key={quote._id} className="hover:bg-slate-50/50 transition-colors">
                  {/* Quote reference */}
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

                  {/* Customer details */}
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{quote.user?.name || 'Deleted Account'}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {quote.user?.organizationName} ({quote.user?.city})
                    </p>
                  </td>

                  {/* Creation date */}
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(quote.createdAt).toLocaleDateString()}
                  </td>

                  {/* Grand total */}
                  <td className="px-6 py-4 text-right font-bold text-indigo-950">
                    Rs. {quote.totalAmount.toFixed(2)}
                  </td>

                  {/* PDF download */}
                  <td className="px-6 py-4 text-center">
                    <a
                      href={`https://sagarbhai-p-ware.onrender.com${quote.pdfPath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-bold px-3 py-1.5 rounded-lg text-[10px] transition-colors"
                      download
                    >
                      <Download size={12} />
                      <span>Download</span>
                    </a>
                  </td>

                  {/* Share actions */}
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setShareModal({ open: true, quote })}
                      className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-150 text-indigo-700 font-bold px-3 py-1.5 rounded-lg text-[10px] flex items-center gap-1 ml-auto"
                    >
                      <Share2 size={12} />
                      <span>Share External</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* SHARE ACTION MODAL */}
      {shareModal.open && shareModal.quote && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Share Quote Externally</h3>
            <p className="text-xs text-slate-500 leading-normal">
              Forward quotation QT-{shareModal.quote._id.toString().substring(18).toUpperCase()} directly to the buyer's channels.
            </p>

            <div className="space-y-2 pt-2">
              <a
                href={getWhatsAppShareUrl(shareModal.quote)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl px-4 py-3 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Phone size={14} /> WhatsApp Share
                </span>
                <ExternalLink size={12} />
              </a>

              <a
                href={getEmailShareUrl(shareModal.quote)}
                className="w-full flex items-center justify-between bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-xs font-bold rounded-xl px-4 py-3 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Mail size={14} /> Email dispatch
                </span>
                <ExternalLink size={12} />
              </a>

              <button
                onClick={() => copyToClipboard(`https://sagarbhai-p-ware.onrender.com${shareModal.quote.pdfPath}`)}
                className="w-full flex items-center bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl px-4 py-3 transition-colors text-left"
              >
                Copy Quotation PDF Link
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShareModal({ open: false, quote: null })}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
