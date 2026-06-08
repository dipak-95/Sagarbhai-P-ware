import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Trash2, CheckCircle, Lock, ArrowRight, ShieldAlert } from 'lucide-react';

export default function Cart() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    orderCart,
    updateOrderQuantity,
    removeFromOrderCart,
    submitOrder
  } = useCart();

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);
  const [inquiryRef, setInquiryRef] = useState('');
 
  const handleOrderCheckout = async () => {
    if (!user) {
      navigate('/login?redirect=/cart');
      return;
    }
 
    if (!user.isAuthorizedBuyer) {
      setErrorMsg('Access Denied. Only approved Authorized Buyers can place orders.');
      return;
    }
 
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await submitOrder();
      if (res && res.data) {
        setInquiryRef(res.data._id.toString().substring(18).toUpperCase());
      }
      setSuccess(true);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit order');
    } finally {
      setLoading(false);
    }
  };
 
  if (success) {
    return (
      <div className="max-w-md mx-auto py-20 text-center px-4">
        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-100 animate-pulse">
          <CheckCircle size={32} />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Order Placed Successfully!</h2>
        
        {inquiryRef && (
          <div className="mt-4 bg-slate-50 border border-slate-100 rounded-2xl p-4 inline-block font-bold">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Inquiry Reference</span>
            <span className="text-sm font-mono text-slate-800">INQ-{inquiryRef}</span>
          </div>
        )}

        <p className="text-slate-500 text-sm mt-4 leading-relaxed">
          Your wholesale order has been submitted for review. An administrator will review the details and update the processing status shortly.
        </p>
        <p className="text-[10px] text-slate-400 mt-5 leading-relaxed">
          * Note: Separate quotations and PDF files will be generated for Sanitary and other categories if you ordered items from both.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mt-8 justify-center">
          <Link
            to="/dashboard/inquiries"
            className="bg-indigo-950 text-white text-xs font-semibold px-6 py-3 rounded-xl shadow-md"
          >
            Go to Dashboard
          </Link>
          <Link
            to="/catalog"
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Continue Browsing
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
      <h1 className="text-3xl font-black text-indigo-950 mb-6">Wholesale Shopping Cart</h1>

      {errorMsg && (
        <div className="bg-red-50 text-red-700 border border-red-100 rounded-xl px-4 py-3 text-xs font-semibold mb-6 flex items-center gap-2">
          <ShieldAlert size={16} className="text-red-500 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {orderCart.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl py-16 text-center px-4">
          <ShoppingCart size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-bold text-slate-800 mb-1">Your cart is empty</h3>
          <p className="text-slate-500 text-sm max-w-sm mx-auto mb-6">
            Browse our catalogue, select items and quantities, and add them here to proceed.
          </p>
          <Link
            to="/catalog"
            className="inline-flex bg-indigo-950 text-white text-xs font-semibold px-6 py-2.5 rounded-xl shadow-md"
          >
            Explore Catalogue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Cart Table List */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                  <th className="px-6 py-4">Product details</th>
                  <th className="px-6 py-4 text-center w-32">Quantity</th>
                  <th className="px-6 py-4 text-center w-20">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orderCart.map(item => (
                  <tr key={item.product._id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Details */}
                    <td className="px-6 py-4 flex gap-4 items-center">
                      <div className="w-14 h-10 bg-slate-100 rounded-lg overflow-hidden border border-slate-200/50 flex-shrink-0">
                        {item.product.images && item.product.images.length > 0 ? (
                          <img
                            src={`https://sagarbhai-p-ware.onrender.com${item.product.images[0]}`}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[8px] text-slate-400 font-bold">N/A</div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link to={`/product/${item.product._id}`} className="font-bold text-slate-900 hover:text-indigo-900 hover:underline block truncate">
                          {item.product.name}
                        </Link>
                        <span className="text-[10px] text-slate-400 font-bold block mt-0.5">Code: {item.product.code}</span>
                      </div>
                    </td>

                    {/* Quantity Picker */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center border border-slate-200 rounded-lg bg-slate-50 overflow-hidden max-w-[100px] mx-auto">
                        <button
                          type="button"
                          onClick={() => updateOrderQuantity(item.product._id, item.quantity - 1)}
                          className="px-2 py-1 text-slate-500 hover:text-slate-800 font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-slate-800">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateOrderQuantity(item.product._id, item.quantity + 1)}
                          className="px-2 py-1 text-slate-500 hover:text-slate-800 font-bold text-xs"
                        >
                          +
                        </button>
                      </div>
                    </td>

                    {/* Trash Delete */}
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => removeFromOrderCart(item.product._id)}
                        className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors inline-block"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Checkout Column */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 uppercase tracking-wider">
                Summary
              </h3>
              
              <div className="flex justify-between items-center text-xs font-medium text-slate-500">
                <span>Unique items:</span>
                <span className="font-bold text-slate-900">{orderCart.length}</span>
              </div>

              <div className="flex justify-between items-center text-xs font-medium text-slate-500">
                <span>Total item count:</span>
                <span className="font-bold text-slate-900">
                  {orderCart.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              </div>

              {/* Dynamic Action Panel based on Auth & Authorized Buyer status */}
              {!user ? (
                <>
                  <div className="bg-indigo-950 text-white rounded-xl p-4 text-center space-y-2 text-[10px]">
                    <Lock size={16} className="mx-auto text-amber-400" />
                    <span className="block font-bold text-indigo-200 uppercase tracking-wide">Login Required</span>
                    <p className="text-slate-300 leading-snug">
                      You must sign in to place wholesale orders. Register or login to checkout.
                    </p>
                  </div>
                  
                  <Link
                    to="/login?redirect=/cart"
                    className="w-full bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-bold py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Sign In to Checkout</span>
                    <ArrowRight size={14} />
                  </Link>
                </>
              ) : !user.isAuthorizedBuyer ? (
                <>
                  <div className="bg-indigo-950 text-white rounded-xl p-4 text-center space-y-2 text-[10px]">
                    <Lock size={16} className="mx-auto text-amber-400" />
                    <span className="block font-bold text-indigo-200 uppercase tracking-wide">Approval Required</span>
                    <p className="text-slate-300 leading-snug">
                      Wholesale ordering is exclusive to approved B2B buyers. Please submit a request to unlock checkout.
                    </p>
                  </div>

                  <Link
                    to="/dashboard/buyer-program"
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-indigo-950 text-xs font-bold py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Apply for Authorized Buyer</span>
                    <ArrowRight size={14} />
                  </Link>
                </>
              ) : (
                <>
                  <div className="bg-indigo-950 text-white rounded-xl p-4 text-center space-y-2 text-[10px]">
                    <ShoppingCart size={16} className="mx-auto text-emerald-400" />
                    <span className="block font-bold text-indigo-200 uppercase tracking-wide">Direct order checkout</span>
                    <p className="text-slate-300 leading-snug">
                      You are checked out as an approved Authorized Buyer. We will process your order and coordinate logistics details.
                    </p>
                  </div>

                  <button
                    onClick={handleOrderCheckout}
                    disabled={loading}
                    className="w-full bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-bold py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <span>Submit Wholesale Order</span>
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
