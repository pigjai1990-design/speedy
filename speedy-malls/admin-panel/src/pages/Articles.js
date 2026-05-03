import React, { useState, useEffect } from 'react';
import adminApi from '../utils/api';
import { Plus, Edit2, Trash2, Search, X, Save, Eye, EyeOff } from 'lucide-react';

const Articles = () => {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [formData, setFormData] = useState({
    title_zh: '', title_en: '', title_zh_hant: '',
    slug: '', summary_zh: '', summary_en: '',
    content_zh: '', content_en: '', content_zh_hant: '',
    featured_image: '', category: '', tags: '',
    meta_keywords: '', meta_description: '', author: '',
    is_published: true,
  });

  useEffect(() => {
    fetchArticles();
    fetchCategories();
  }, []);

  const fetchArticles = async () => {
    try {
      const res = await adminApi.get('/articles', { params: { limit: 100 } });
      setArticles(res.data.articles);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await adminApi.get('/articles/categories/all');
      setCategories(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      };

      if (editingArticle) {
        await adminApi.put(`/articles/${editingArticle.id}`, data);
      } else {
        await adminApi.post('/articles', data);
      }
      setShowModal(false);
      setEditingArticle(null);
      resetForm();
      fetchArticles();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this article?')) return;
    try {
      await adminApi.delete(`/articles/${id}`);
      fetchArticles();
    } catch (error) {
      console.error(error);
    }
  };

  const handleTogglePublish = async (article) => {
    try {
      await adminApi.put(`/articles/${article.id}`, {
        ...article,
        is_published: !article.is_published,
      });
      fetchArticles();
    } catch (error) {
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      title_zh: '', title_en: '', title_zh_hant: '',
      slug: '', summary_zh: '', summary_en: '',
      content_zh: '', content_en: '', content_zh_hant: '',
      featured_image: '', category: '', tags: '',
      meta_keywords: '', meta_description: '', author: '',
      is_published: true,
    });
  };

  const handleEdit = (article) => {
    setEditingArticle(article);
    setFormData({
      title_zh: article.title || '',
      title_en: article.title_en || '',
      title_zh_hant: article.title_zh_hant || '',
      slug: article.slug,
      summary_zh: article.summary || '',
      summary_en: article.summary_en || '',
      content_zh: article.content || '',
      content_en: article.content_en || '',
      content_zh_hant: article.content_zh_hant || '',
      featured_image: article.featured_image || '',
      category: article.category || '',
      tags: Array.isArray(article.tags) ? article.tags.join(', ') : article.tags || '',
      meta_keywords: article.meta_keywords || '',
      meta_description: article.meta_description || '',
      author: article.author || '',
      is_published: article.is_published,
    });
    setShowModal(true);
  };

  const filteredArticles = articles.filter(a =>
    a.title?.toLowerCase().includes(search.toLowerCase()) ||
    a.slug?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Articles</h1>
        <button
          onClick={() => { setEditingArticle(null); resetForm(); setShowModal(true); }}
          className="admin-btn flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Article
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search articles..."
          className="admin-input pl-10 w-full max-w-md"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
        </div>
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-gray-700">
                <th className="pb-3 pr-4">Title</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Author</th>
                <th className="pb-3 pr-4">Views</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredArticles.map((article) => (
                <tr key={article.id} className="border-b border-gray-700/50">
                  <td className="py-3 pr-4">
                    <p className="font-medium">{article.title}</p>
                    <p className="text-gray-500 text-xs">{article.slug}</p>
                  </td>
                  <td className="py-3 pr-4 text-gray-400">{article.category}</td>
                  <td className="py-3 pr-4 text-gray-400">{article.author || 'N/A'}</td>
                  <td className="py-3 pr-4">{article.view_count}</td>
                  <td className="py-3 pr-4">
                    <button
                      onClick={() => handleTogglePublish(article)}
                      className={`px-2 py-1 rounded-full text-xs transition ${
                        article.is_published
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-gray-500/20 text-gray-400'
                      }`}
                    >
                      {article.is_published ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="py-3 pr-4 text-gray-400">
                    {article.published_at ? new Date(article.published_at).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(article)}
                        className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(article.id)}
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
              <h2 className="text-xl font-bold">{editingArticle ? 'Edit Article' : 'Add Article'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Title (中文) *</label>
                  <input
                    type="text"
                    value={formData.title_zh}
                    onChange={(e) => setFormData({ ...formData, title_zh: e.target.value })}
                    className="admin-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Title (English) *</label>
                  <input
                    type="text"
                    value={formData.title_en}
                    onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                    className="admin-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Title (繁體)</label>
                  <input
                    type="text"
                    value={formData.title_zh_hant}
                    onChange={(e) => setFormData({ ...formData, title_zh_hant: e.target.value })}
                    className="admin-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="admin-input"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>{cat.name_zh}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Summary (中文)</label>
                  <textarea
                    value={formData.summary_zh}
                    onChange={(e) => setFormData({ ...formData, summary_zh: e.target.value })}
                    className="admin-input min-h-[80px]"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Summary (English)</label>
                  <textarea
                    value={formData.summary_en}
                    onChange={(e) => setFormData({ ...formData, summary_en: e.target.value })}
                    className="admin-input min-h-[80px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Featured Image URL</label>
                <input
                  type="url"
                  value={formData.featured_image}
                  onChange={(e) => setFormData({ ...formData, featured_image: e.target.value })}
                  className="admin-input"
                  placeholder="https://..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Content (中文) *</label>
                  <textarea
                    value={formData.content_zh}
                    onChange={(e) => setFormData({ ...formData, content_zh: e.target.value })}
                    className="admin-input min-h-[200px]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Content (English) *</label>
                  <textarea
                    value={formData.content_en}
                    onChange={(e) => setFormData({ ...formData, content_en: e.target.value })}
                    className="admin-input min-h-[200px]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Content (繁體)</label>
                <textarea
                  value={formData.content_zh_hant}
                  onChange={(e) => setFormData({ ...formData, content_zh_hant: e.target.value })}
                  className="admin-input min-h-[200px]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    className="admin-input"
                    placeholder="tag1, tag2, tag3"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Meta Keywords</label>
                  <input
                    type="text"
                    value={formData.meta_keywords}
                    onChange={(e) => setFormData({ ...formData, meta_keywords: e.target.value })}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Meta Description</label>
                  <input
                    type="text"
                    value={formData.meta_description}
                    onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                    className="admin-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Author</label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    className="admin-input"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_published"
                    checked={formData.is_published}
                    onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label htmlFor="is_published" className="text-sm text-gray-400">Publish immediately</label>
                </div>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition">
                  Cancel
                </button>
                <button type="submit" className="flex-1 admin-btn flex items-center justify-center gap-2">
                  <Save className="w-5 h-5" />
                  {editingArticle ? 'Update' : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Articles;
