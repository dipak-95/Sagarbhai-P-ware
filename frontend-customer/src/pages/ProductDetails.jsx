import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, ClipboardList, ShoppingCart, CheckCircle, FileText, Lock } from 'lucide-react';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToInquiryCart, addToOrderCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState('');
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/catalog/products/${id}`);
        if (res.success) {
          setProduct(res.data);
          if (res.data.images && res.data.images.length > 0) {
            setActiveImage(res.data.images[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching product:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleInquiryAdd = () => {
    if (!product) return;
    addToInquiryCart(product, quantity);
    triggerSuccess(`Added ${quantity} x ${product.name} to Inquiry List`);
  };

  const handleOrderAdd = () => {
    if (!product) return;
    addToOrderCart(product, quantity);
    triggerSuccess(`Added ${quantity} x ${product.name} to Order Cart`);
  };

  const triggerSuccess = (message) => {
    setSuccessMsg(message);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-4 text-slate-500 text-sm">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto py-16 text-center px-4">
        <h2 className="text-xl font-bold text-slate-800">Product Not Found</h2>
        <p className="text-slate-500 text-sm mt-2">The product you are trying to view does not exist or has been removed.</p>
        <Link to="/catalog" className="mt-6 inline-flex bg-indigo-950 text-white px-6 py-2.5 rounded-xl text-sm font-semibold">
          Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
      {/* Toast Alert */}
      {successMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle className="text-emerald-400" size={18} />
          <span className="text-sm font-medium">{successMsg}</span>
        </div>
      )}

      {/* Back button */}
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-semibold mb-6 transition-colors">
        <ArrowLeft size={14} /> Back to products
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* --- Left Column: Images --- */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden aspect-video flex items-center justify-center p-4">
            {activeImage ? (
              <img
                src={`https://sagarbhai-p-ware.onrender.com${activeImage}`}
                alt={product.name}
                className="w-full h-full object-contain max-h-[300px]"
              />
            ) : (
              <div className="text-slate-400 font-bold text-sm">No Image Available</div>
            )}
          </div>

          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-14 rounded-lg overflow-hidden bg-white border-2 flex-shrink-0 ${
                    activeImage === img ? 'border-indigo-600' : 'border-slate-200'
                  }`}
                >
                  <img src={`https://sagarbhai-p-ware.onrender.com${img}`} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* --- Middle Column: Description & Specifications --- */}
        <div className="lg:col-span-4 space-y-8">
          <div>
            <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-2.5 py-1 rounded-full border border-indigo-100 uppercase">
              {product.category?.name}
              {product.subCategory?.name ? ` > ${product.subCategory.name}` : ''}
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-4 leading-tight">{product.name}</h1>
            <p className="text-xs text-indigo-600 font-bold mt-1.5 uppercase tracking-wide">Catalog Code: {product.code}</p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 mb-3">Product Description</h3>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{product.description}</p>
          </div>

          {/* Specifications Table */}
          {product.specifications && product.specifications.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 mb-3">Technical Specifications</h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <table className="w-full text-left text-xs border-collapse">
                  <tbody>
                    {product.specifications.map((spec, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
                        <td className="font-bold text-slate-700 px-4 py-3 border-b border-slate-200/60 w-1/3">{spec.key}</td>
                        <td className="text-slate-600 px-4 py-3 border-b border-slate-200/60">{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Technical Documents */}
          {product.documents && product.documents.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 mb-3">Product Sheets & Leaflets</h3>
              <div className="space-y-2">
                {product.documents.map((doc, i) => (
                  <a
                    key={i}
                    href={`https://sagarbhai-p-ware.onrender.com${doc}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 transition-colors"
                  >
                    <FileText size={16} />
                    <span>Download Technical Sheet #{i + 1}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* --- Right Column: Inquiry / Ordering Actions --- */}
        <div className="lg:col-span-3">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm sticky top-24 space-y-6">
            
            {/* Confidential Pricing Warning */}
            <div className="bg-indigo-950 text-white rounded-xl p-4 text-center space-y-2">
              <Lock size={18} className="mx-auto text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-200">Price Confidential</h4>
              <p className="text-[10px] text-slate-300 leading-snug">
                B2B commercial wholesale rates are hidden to protect trade structures. Register and request a quote.
              </p>
            </div>

            {/* Quantity Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase">Request Quantity</label>
              <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-4 py-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 font-bold transition-colors"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-transparent text-center focus:outline-none font-bold text-slate-900 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setQuantity(q => q + 1)}
                  className="px-4 py-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 font-bold transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Cart submit actions */}
            <div className="space-y-2.5">
              <button
                onClick={handleOrderAdd}
                className="w-full bg-indigo-950 hover:bg-indigo-900 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
              >
                <ShoppingCart size={14} /> Add to Order Cart
              </button>

              {(!user || !user.isAuthorizedBuyer) && (
                <div className="text-[10px] text-slate-400 text-center leading-normal pt-2 border-t border-slate-100">
                  Are you an approved trade buyer? Apply for <Link to="/dashboard/buyer-program" className="text-indigo-600 font-bold hover:underline">Authorized Buyer</Link> status to enable checkout options.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
