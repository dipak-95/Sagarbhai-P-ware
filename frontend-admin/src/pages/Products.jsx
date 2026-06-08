import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Package, Trash2, Edit2, Plus, CheckCircle, XCircle, FileText, Upload, ShieldAlert } from 'lucide-react';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modal States
  const [formOpen, setFormOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [productId, setProductId] = useState('');
  
  // Form fields
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [specs, setSpecs] = useState([{ key: '', value: '' }]);
  
  // File uploads
  const [imageFiles, setImageFiles] = useState([]);
  const [docFiles, setDocFiles] = useState([]);
  
  // Existing files to keep/remove (Edit mode)
  const [existingImages, setExistingImages] = useState([]);
  const [existingDocs, setExistingDocs] = useState([]);
  const [removeImages, setRemoveImages] = useState([]);
  const [removeDocs, setRemoveDocs] = useState([]);

  const [errorMsg, setErrorMsg] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/catalog/products?isActive=all'); // Admin gets active/inactive
      if (res.success) setProducts(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const catRes = await api.get('/catalog/categories');
      if (catRes.success) setCategories(catRes.data);

      const subRes = await api.get('/catalog/subcategories');
      if (subRes.success) setSubCategories(subRes.data);
    } catch (err) {
      console.error('Failed to load category filters', err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchFilters();
  }, []);

  // Filter sub-categories based on selected category in form
  const filteredSubCategories = subCategories.filter(
    sub => sub.category?._id === category || sub.category === category
  );

  const triggerFeedback = (msg) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // --- Specifications Builder Helpers ---
  const handleAddSpecRow = () => {
    setSpecs([...specs, { key: '', value: '' }]);
  };

  const handleRemoveSpecRow = (idx) => {
    setSpecs(specs.filter((_, i) => i !== idx));
  };

  const handleSpecChange = (idx, field, val) => {
    setSpecs(
      specs.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  // --- Submit handler ---
  const formRef = React.useRef(null);

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    const missing = [];
    if (!name) missing.push('Product Name');
    if (!code) missing.push('Product Code');
    if (!category) missing.push('Category');
    if (!description) missing.push('Description');

    if (missing.length > 0) {
      setErrorMsg(`Please fill in: ${missing.join(', ')}`);
      setSubmitting(false);
      if (formRef.current) formRef.current.scrollTop = 0;
      return;
    }

    // Filter out empty spec rows
    const validSpecs = specs.filter(s => s.key.trim() && s.value.trim());

    // Prepare FormData
    const formData = new FormData();
    formData.append('name', name);
    formData.append('code', code.toUpperCase());
    formData.append('category', category);
    formData.append('subCategory', subCategory || '');
    formData.append('description', description);
    formData.append('isActive', isActive);
    formData.append('specifications', JSON.stringify(validSpecs));

    // Append new files
    imageFiles.forEach(file => {
      formData.append('images', file);
    });
    docFiles.forEach(file => {
      formData.append('documents', file);
    });

    // Send removal info (Edit mode)
    if (isEdit) {
      formData.append('removeImages', JSON.stringify(removeImages));
      formData.append('removeDocuments', JSON.stringify(removeDocs));
    }

    try {
      let res;
      if (isEdit) {
        res = await api.putFormData(`/catalog/products/${productId}`, formData);
        triggerFeedback('Product updated successfully');
      } else {
        res = await api.postFormData('/catalog/products', formData);
        triggerFeedback('Product created successfully');
      }

      if (res.success) {
        closeForm();
        fetchProducts();
      }
    } catch (err) {
      console.error('PRODUCT SUBMIT ERROR:', err);
      setErrorMsg(err.message || 'Product upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this product? All files will be unlinked.')) return;
    try {
      const res = await api.delete(`/catalog/products/${id}`);
      if (res.success) {
        triggerFeedback('Product deleted successfully');
        fetchProducts();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Delete failed');
    }
  };

  // --- Form controllers ---
  const openAddForm = () => {
    setIsEdit(false);
    setName('');
    setCode('');
    setCategory('');
    setSubCategory('');
    setDescription('');
    setIsActive(true);
    setSpecs([{ key: '', value: '' }]);
    setImageFiles([]);
    setDocFiles([]);
    setExistingImages([]);
    setExistingDocs([]);
    setRemoveImages([]);
    setRemoveDocs([]);
    setFormOpen(true);
  };

  const openEditForm = (prod) => {
    setIsEdit(true);
    setProductId(prod._id);
    setName(prod.name);
    setCode(prod.code);
    setCategory(prod.category?._id || prod.category || '');
    setSubCategory(prod.subCategory?._id || prod.subCategory || '');
    setDescription(prod.description);
    setIsActive(prod.isActive);
    setSpecs(prod.specifications.length > 0 ? prod.specifications : [{ key: '', value: '' }]);
    
    // Reset file uploads state
    setImageFiles([]);
    setDocFiles([]);
    
    // Set existing files
    setExistingImages(prod.images || []);
    setExistingDocs(prod.documents || []);
    setRemoveImages([]);
    setRemoveDocs([]);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setErrorMsg('');
  };

  const toggleProductActive = async (prod) => {
    try {
      const res = await api.putFormData(`/catalog/products/${prod._id}`, (() => {
        const fd = new FormData();
        fd.append('isActive', !prod.isActive);
        return fd;
      })());
      if (res.success) {
        triggerFeedback(`Product ${!prod.isActive ? 'activated' : 'deactivated'}`);
        fetchProducts();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Toggle status failed');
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
        <div className="bg-red-50 text-red-655 text-red-755 text-red-700 border border-red-100 rounded-xl px-4 py-3 text-xs font-semibold flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="font-bold text-sm">&times;</button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-indigo-950">Products Catalog</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage products specs, upload media and download assets</p>
        </div>

        <button
          onClick={openAddForm}
          className="bg-emerald-500 hover:bg-emerald-600 text-indigo-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-1"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Products Table list */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500">
          <Package size={36} className="mx-auto text-slate-300 mb-2" />
          <p className="text-xs font-semibold">No catalog items registered. Click Add Product to get started.</p>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                <th className="px-6 py-4 w-12 text-center">Thumb</th>
                <th className="px-6 py-4">Product details</th>
                <th className="px-6 py-4">Catalog Code</th>
                <th className="px-6 py-4">Category / Sub-category</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map(prod => (
                <tr key={prod._id} className="hover:bg-slate-50/50 transition-colors">
                  {/* Image Thumbnail */}
                  <td className="px-6 py-4 text-center">
                    <div className="w-12 h-8 bg-slate-100 rounded border border-slate-200 overflow-hidden mx-auto flex items-center justify-center">
                      {prod.images && prod.images.length > 0 ? (
                        <img
                          src={`https://sagarbhai-p-ware.onrender.com${prod.images[0]}`}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[8px] text-slate-400 font-black">N/A</span>
                      )}
                    </div>
                  </td>

                  {/* Title & Description */}
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900 leading-tight">{prod.name}</p>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-1 max-w-sm">{prod.description}</p>
                  </td>

                  {/* Code */}
                  <td className="px-6 py-4 font-mono font-bold text-slate-700">{prod.code}</td>

                  {/* Category names */}
                  <td className="px-6 py-4 text-slate-655 text-slate-600">
                    <p className="font-semibold text-[10px]">{prod.category?.name || 'Category'}</p>
                    <p className="text-[10px] text-slate-455 text-slate-400 mt-0.5">{prod.subCategory?.name || '-'}</p>
                  </td>

                  {/* Activation status toggle */}
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => toggleProductActive(prod)}
                      className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                        prod.isActive
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-red-50 text-red-705 text-red-700 border-red-200'
                      }`}
                    >
                      {prod.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </button>
                  </td>

                  {/* CRUD Actions */}
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => openEditForm(prod)}
                      className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-indigo-700 p-2 rounded-lg transition-colors"
                      title="Edit product"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(prod._id)}
                      className="bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 p-2 rounded-lg transition-colors"
                      title="Delete product"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* FULL PRODUCT UPLOAD FORM MODAL */}
      {formOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <form
            ref={formRef}
            onSubmit={handleProductSubmit}
            className="bg-white border border-slate-200 rounded-3xl w-full max-w-3xl p-6 sm:p-8 shadow-2xl my-8 space-y-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-900 text-base">
                {isEdit ? 'Modify Catalog Product' : 'Add New Catalog Product'}
              </h3>
              <button
                type="button"
                onClick={closeForm}
                className="text-slate-400 hover:text-slate-655 text-lg p-1"
              >
                &times;
              </button>
            </div>

            {/* Error message inside form */}
            {errorMsg && (
              <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
                <XCircle size={16} className="flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Shielded Copper Wire 2.5mm"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-650"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Product Code (Unique) *
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. SCW-2500"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-655"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setSubCategory(''); // Reset subcategory selection
                  }}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-650"
                >
                  <option value="" disabled>Select parent category...</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Sub-Category (Optional)
                </label>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  disabled={!category}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-655 disabled:opacity-50"
                >
                  <option value="">None (Direct under category)</option>
                  {filteredSubCategories.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </select>
                {category && filteredSubCategories.length === 0 && (
                  <p className="text-[10px] text-amber-600 font-semibold mt-1">
                    ⚠ No sub-categories exist for this category. Please create one first from the Categories page.
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Description *
              </label>
              <textarea
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Technical details description..."
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            {/* Dynamic Specifications builder */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Technical Specifications Table
                </label>
                <button
                  type="button"
                  onClick={handleAddSpecRow}
                  className="text-indigo-650 hover:text-indigo-800 text-[10px] font-black uppercase flex items-center gap-0.5"
                >
                  <Plus size={12} /> Add Row
                </button>
              </div>
              <div className="space-y-2">
                {specs.map((spec, idx) => (
                  <div key={idx} className="flex gap-3 items-center">
                    <input
                      type="text"
                      placeholder="e.g. Voltage"
                      value={spec.key}
                      onChange={(e) => handleSpecChange(idx, 'key', e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-2.5 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="e.g. 240V"
                      value={spec.value}
                      onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-2.5 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSpecRow(idx)}
                      className="text-red-500 hover:text-red-750 p-2"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Existing images list (EDIT MODE) */}
            {isEdit && existingImages.length > 0 && (
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Current Product Images (Click to delete)
                </label>
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {existingImages.map((img, i) => {
                    const isRemoved = removeImages.includes(img);
                    return (
                      <div
                        key={i}
                        onClick={() => {
                          if (isRemoved) {
                            setRemoveImages(removeImages.filter(x => x !== img));
                          } else {
                            setRemoveImages([...removeImages, img]);
                          }
                        }}
                        className={`relative w-20 h-14 bg-slate-50 border rounded-lg overflow-hidden flex-shrink-0 cursor-pointer ${
                          isRemoved ? 'border-red-500 opacity-40' : 'border-slate-200'
                        }`}
                      >
                        <img src={`https://sagarbhai-p-ware.onrender.com${img}`} alt="" className="w-full h-full object-cover" />
                        {isRemoved && (
                          <div className="absolute inset-0 bg-red-500/10 flex items-center justify-center font-bold text-[9px] text-red-655">
                            Deleting
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Image Files Upload */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Upload Product Images (supports multiple)
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-3 text-center bg-slate-50 hover:bg-slate-100 transition-colors relative">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setImageFiles(Array.from(e.target.files))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex items-center justify-center gap-2 text-slate-500">
                    <Upload size={16} />
                    <span className="text-[10px] font-bold uppercase">
                      {imageFiles.length > 0 ? `${imageFiles.length} files selected` : 'Select Images'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Upload PDF Documents (supports multiple)
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-3 text-center bg-slate-50 hover:bg-slate-100 transition-colors relative">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setDocFiles(Array.from(e.target.files))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex items-center justify-center gap-2 text-slate-500">
                    <Upload size={16} />
                    <span className="text-[10px] font-bold uppercase">
                      {docFiles.length > 0 ? `${docFiles.length} files selected` : 'Select Documents'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Active checkbox */}
            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isActiveCheckbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-indigo-650"
              />
              <label htmlFor="isActiveCheckbox" className="text-xs font-bold text-slate-700 uppercase cursor-pointer">
                Product Active (Visible in catalog)
              </label>
            </div>

            {/* Modal actions */}
            <div className="flex gap-3 justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={closeForm}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-semibold px-6 py-2.5 rounded-lg flex items-center justify-center"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Save Product'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
