import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { FolderTree, Trash2, Edit2, Plus, CheckCircle } from 'lucide-react';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('categories');
  const [loading, setLoading] = useState(true);

  // Forms states
  const [catForm, setCatForm] = useState({ open: false, isEdit: false, id: '', name: '', description: '' });
  const [subForm, setSubForm] = useState({ open: false, isEdit: false, id: '', name: '', category: '', description: '' });

  const [errorMsg, setErrorMsg] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get('/catalog/categories');
      if (res.success) setCategories(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get('/catalog/subcategories');
      if (res.success) setSubCategories(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch sub-categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'categories') {
      fetchCategories();
    } else {
      fetchCategories(); // Needed for category dropdown in sub-category form
      fetchSubCategories();
    }
  }, [activeTab]);

  const triggerFeedback = (msg) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // --- Category CRUD Actions ---

  const handleCatSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!catForm.name) {
      setErrorMsg('Category name is required');
      return;
    }

    try {
      let res;
      if (catForm.isEdit) {
        res = await api.put(`/catalog/categories/${catForm.id}`, {
          name: catForm.name,
          description: catForm.description
        });
        triggerFeedback('Category updated successfully');
      } else {
        res = await api.post('/catalog/categories', {
          name: catForm.name,
          description: catForm.description
        });
        triggerFeedback('Category created successfully');
      }

      if (res.success) {
        setCatForm({ open: false, isEdit: false, id: '', name: '', description: '' });
        fetchCategories();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Submit failed');
    }
  };

  const handleCatDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category? Make sure no subcategories or products are linked to it.')) return;
    try {
      const res = await api.delete(`/catalog/categories/${id}`);
      if (res.success) {
        triggerFeedback(res.message || 'Category deleted');
        fetchCategories();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Delete failed');
    }
  };


  // --- Sub-category CRUD Actions ---

  const handleSubSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!subForm.name || !subForm.category) {
      setErrorMsg('Name and parent category are required');
      return;
    }

    try {
      let res;
      if (subForm.isEdit) {
        res = await api.put(`/catalog/subcategories/${subForm.id}`, {
          name: subForm.name,
          category: subForm.category,
          description: subForm.description
        });
        triggerFeedback('Sub-category updated successfully');
      } else {
        res = await api.post('/catalog/subcategories', {
          name: subForm.name,
          category: subForm.category,
          description: subForm.description
        });
        triggerFeedback('Sub-category created successfully');
      }

      if (res.success) {
        setSubForm({ open: false, isEdit: false, id: '', name: '', category: '', description: '' });
        fetchSubCategories();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Submit failed');
    }
  };

  const handleSubDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this sub-category? Make sure no products are linked to it.')) return;
    try {
      const res = await api.delete(`/catalog/subcategories/${id}`);
      if (res.success) {
        triggerFeedback(res.message || 'Sub-category deleted');
        fetchSubCategories();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Delete failed');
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
          <h1 className="text-2xl font-black text-indigo-950">Category Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">Organize product groupings for catalog filtering</p>
        </div>

        <div className="flex items-center gap-4">
          {/* Tab selector */}
          <div className="flex border border-slate-200 bg-white p-1 rounded-xl shadow-sm">
            <button
              onClick={() => setActiveTab('categories')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'categories' ? 'bg-indigo-950 text-white shadow-sm' : 'text-slate-655 text-slate-655 text-slate-600'
              }`}
            >
              Categories
            </button>
            <button
              onClick={() => setActiveTab('subcategories')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'subcategories' ? 'bg-indigo-950 text-white shadow-sm' : 'text-slate-655 text-slate-655 text-slate-600'
              }`}
            >
              Sub-Categories
            </button>
          </div>

          {/* Add triggers */}
          {activeTab === 'categories' ? (
            <button
              onClick={() => setCatForm({ open: true, isEdit: false, id: '', name: '', description: '' })}
              className="bg-emerald-500 hover:bg-emerald-600 text-indigo-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-1"
            >
              <Plus size={16} /> Add Category
            </button>
          ) : (
            <button
              onClick={() => setSubForm({ open: true, isEdit: false, id: '', name: '', category: categories[0]?._id || '', description: '' })}
              className="bg-emerald-500 hover:bg-emerald-600 text-indigo-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-1"
            >
              <Plus size={16} /> Add Sub-category
            </button>
          )}
        </div>
      </div>

      {/* TABLES VIEW */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : activeTab === 'categories' ? (
        // --- Categories Table ---
        categories.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500">
            <FolderTree size={36} className="mx-auto text-slate-300 mb-2" />
            <p className="text-xs">No categories created yet.</p>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                  <th className="px-6 py-4 w-1/3">Category Name</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map(cat => (
                  <tr key={cat._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-bold text-slate-900">{cat.name}</td>
                    <td className="px-6 py-4 text-slate-500 max-w-md truncate">{cat.description || '-'}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => setCatForm({ open: true, isEdit: true, id: cat._id, name: cat.name, description: cat.description || '' })}
                        className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-indigo-700 p-2 rounded-lg transition-colors"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleCatDelete(cat._id)}
                        className="bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 p-2 rounded-lg transition-colors"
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
      ) : (
        // --- Sub-categories Table ---
        subCategories.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/50 py-16 text-center text-slate-500">
            <FolderTree size={36} className="mx-auto text-slate-300 mb-2" />
            <p className="text-xs">No sub-categories created yet.</p>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-100">
                  <th className="px-6 py-4">Sub-category Name</th>
                  <th className="px-6 py-4">Parent Category</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subCategories.map(sub => (
                  <tr key={sub._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-bold text-slate-900">{sub.name}</td>
                    <td className="px-6 py-4">
                      <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold border border-indigo-100">
                        {sub.category?.name || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 max-w-sm truncate">{sub.description || '-'}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() =>
                          setSubForm({
                            open: true,
                            isEdit: true,
                            id: sub._id,
                            name: sub.name,
                            category: sub.category?._id || '',
                            description: sub.description || ''
                          })
                        }
                        className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-indigo-700 p-2 rounded-lg transition-colors"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleSubDelete(sub._id)}
                        className="bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 p-2 rounded-lg transition-colors"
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

      {/* CATEGORY FORM MODAL */}
      {catForm.open && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <form onSubmit={handleCatSubmit} className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              {catForm.isEdit ? 'Edit Category' : 'Create Category'}
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="e.g. Electrical Components"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  placeholder="e.g. Wholesale heavy-duty wires, conduits and switchgear components"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setCatForm({ open: false, isEdit: false, id: '', name: '', description: '' })}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SUB-CATEGORY FORM MODAL */}
      {subForm.open && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <form onSubmit={handleSubSubmit} className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              {subForm.isEdit ? 'Edit Sub-category' : 'Create Sub-category'}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Sub-category Name *
                </label>
                <input
                  type="text"
                  value={subForm.name}
                  onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                  placeholder="e.g. Switchgears & MCB"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Parent Category *
                </label>
                <select
                  value={subForm.category}
                  onChange={(e) => setSubForm({ ...subForm, category: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="" disabled>Select parent category...</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={subForm.description}
                  onChange={(e) => setSubForm({ ...subForm, description: e.target.value })}
                  placeholder="e.g. Domestic and commercial switchgear units"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setSubForm({ open: false, isEdit: false, id: '', name: '', category: '', description: '' })}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
