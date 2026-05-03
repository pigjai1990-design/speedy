import React, { useState, useEffect } from 'react';
import adminApi from '../utils/api';
import { Plus, Edit2, Trash2, Search, X, Save, Image } from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name_zh: '', name_en: '', name_zh_hant: '',
    slug: '', category_id: '', brand: '', origin: '', tar_content: '',
    description_zh: '', description_en: '', image_url: '',
    prices: [
      { region: 'CN', currency: 'CNY', price: 0, vip_price: 0, svip_price: 0 },
      { region: 'EU', currency: 'GBP', price: 0, vip_price: 0, svip_price: 0 },
      { region: 'HK', currency: 'HKD', price: 0, vip_price: 0, svip_price: 0 },
    ]
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await adminApi.get('/admin/products');
      setProducts(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await adminApi.get('/products/categories/all');
      setCategories(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await adminApi.put(`/admin/products/${editingProduct.id}`, { ...formData, is_active: true });
      } else {
        await adminApi.post('/admin/products', formData);
      }
      setShowModal(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await adminApi.delete(`/admin/products/${id}`);
      fetchProducts();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name_zh: product.name_zh,
      name_en: product.name_en,
      name_zh_hant: product.name_zh_hant || '',
      slug: product.slug,
      category_id: product.category_id,
      brand: product.brand || '',
      origin: product.origin || '',
      tar_content: product.tar_content || '',
      description_zh: product.description_zh || '',
      description_en: product.description_en || '',
      image_url: product.image_url || '',
      prices: product.prices || formData.prices,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name_zh: '', name_en: '', name_zh_hant: '',
      slug: '', category_id: '', brand: '', origin: '', tar_content: '',
      description_zh: '', description_en: '', image_url: '',
      prices: [
        { region: 'CN', currency: 'CNY', price: 0, vip_price: 0, svip_price: 0 },
        { region: 'EU', currency: 'GBP', price: 0, vip_price: 0, svip_price: 0 },
        { region: 'HK', currency: 'HKD', price: 0, vip_price: 0, svip_price: 0 },
      ]
    });
  };

  const updatePrice = (index, field, value) => {
    const newPrices = [...formData.prices];
    newPrices[index] = { ...newPrices[index], [field]: parseFloat(value) || 0 };
    setFormData({ ...formData, prices: newPrices });
  };

  const filteredProducts = products.filter(p => 
    p.name_zh?.toLowerCase().includes(search.toLowerCase()) ||
    p.name_en?.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Products</h1>
        <button
          onClick={() => { setEditingProduct(null); resetForm(); setShowModal(true); }}
          className="admin-btn flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="admin-input pl-10 w-full max-w-md"
        />
      </div>

      {/* Products Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
        </div>
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-gray-700">
                <th className="pb-3 pr-4">Image</th>
                <th className="pb-3 pr-4">Name</th>
                <th className="pb-3 pr-4">Brand</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Prices</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-700/50">
                  <td className="py-3 pr-4">
                    <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center">
                      {product.image_url ? (
                        <img src={product.image_url} alt="" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <Image className="w-5 h-5 text-gray-500" />
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium">{product.name_zh}</p>
                    <p className="text-gray-500 text-xs">{product.name_en}</p>
                  </td>
                  <td className="py-3 pr-4 text-gray-400">{product.brand}</td>
                  <td className="py-3 pr-4 text-gray-400">{product.category_name}</td>
                  <td className="py-3 pr-4">
                    <div className="space-y-1 text-xs">
                      {product.prices?.map((p, i) => (
                        <div key={i} className="text-gray-400">
                          {p.region}: {p.currency} {p.price}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      product.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {product.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-gray-800 rounded-xl border border-gray-700 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gray-800 border-b border-gray-700 p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Name (中文) *</label>
                  <input
                    type="text"
                    value={formData.name_zh}
                    onChange={(e) => setFormData({ ...formData, name_zh: e.target.value })}
                    className="admin-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Name (English) *</label>
                  <input
                    type="text"
                    value={formData.name_en}
                    onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                    className="admin-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Name (繁體)</label>
                  <input
                    type="text"
                    value={formData.name_zh_hant}
                    onChange={(e) => setFormData({ ...formData, name_zh_hant: e.target.value })}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Slug *</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="admin-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Category *</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="admin-input"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name_zh}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Brand</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Origin</label>
                  <input
                    type="text"
                    value={formData.origin}
                    onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tar Content</label>
                  <input
                    type="text"
                    value={formData.tar_content}
                    onChange={(e) => setFormData({ ...formData, tar_content: e.target.value })}
                    className="admin-input"
                    placeholder="e.g. 8mg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Image URL</label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="admin-input"
                  placeholder="https://..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Description (中文)</label>
                  <textarea
                    value={formData.description_zh}
                    onChange={(e) => setFormData({ ...formData, description_zh: e.target.value })}
                    className="admin-input min-h-[100px]"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Description (English)</label>
                  <textarea
                    value={formData.description_en}
                    onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                    className="admin-input min-h-[100px]"
                  />
                </div>
              </div>

              {/* Prices */}
              <div>
                <h3 className="font-bold mb-4">Regional Prices</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {formData.prices.map((price, index) => (
                    <div key={price.region} className="bg-gray-900 p-4 rounded-lg">
                      <h4 className="font-semibold mb-3">{price.region} ({price.currency})</h4>
                      <div className="space-y-2">
                        <div>
                          <label className="text-xs text-gray-500">Regular Price</label>
                          <input
                            type="number"
                            value={price.price}
                            onChange={(e) => updatePrice(index, 'price', e.target.value)}
                            className="admin-input"
                            step="0.01"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">VIP Price</label>
                          <input
                            type="number"
                            value={price.vip_price}
                            onChange={(e) => updatePrice(index, 'vip_price', e.target.value)}
                            className="admin-input"
                            step="0.01"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">SVIP Price</label>
                          <input
                            type="number"
                            value={price.svip_price}
                            onChange={(e) => updatePrice(index, 'svip_price', e.target.value)}
                            className="admin-input"
                            step="0.01"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition">
                  Cancel
                </button>
                <button type="submit" className="flex-1 admin-btn flex items-center justify-center gap-2">
                  <Save className="w-5 h-5" />
                  {editingProduct ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
