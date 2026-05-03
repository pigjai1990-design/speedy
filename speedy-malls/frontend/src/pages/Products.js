import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import SEO from '../components/SEO';
import api from '../utils/api';
import { Search, Filter, ChevronDown, ShoppingCart, Star } from 'lucide-react';

const Products = () => {
  const { language, region, addToCart } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [selectedCategory, sortBy, page, region]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/products/categories/all');
      setCategories(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        region,
        page,
        limit: 20,
        ...(selectedCategory && { category: selectedCategory }),
        ...(searchQuery && { search: searchQuery }),
      };
      const res = await api.get('/products', { params });
      setProducts(res.data.products);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleCategoryChange = (slug) => {
    setSelectedCategory(slug === selectedCategory ? '' : slug);
    setPage(1);
  };

  return (
    <>
      <SEO 
        title={t('products', language)}
        description={language === 'en' ? 'Browse our wide selection of premium cigarettes' : '浏览我们丰富的优质香烟产品'}
        keywords="cigarettes, tobacco, buy online, marlboro, dunhill"
        url="/products"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">{t('products', language)}</h1>

          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('search', language)}
                  className="input-field pl-10"
                />
                <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-500" />
              </div>
            </form>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-field pr-10 appearance-none cursor-pointer"
              >
                <option value="newest">{t('newest', language)}</option>
                <option value="price-asc">{t('priceLow', language)}</option>
                <option value="price-desc">{t('priceHigh', language)}</option>
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-5 h-5 text-gray-500 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-5 h-5 text-primary-500" />
                <h3 className="font-semibold">{t('filter', language)}</h3>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => handleCategoryChange('')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                    !selectedCategory ? 'bg-primary-600 text-white' : 'text-gray-400 hover:bg-dark-700'
                  }`}
                >
                  {t('all', language)}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.slug)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                      selectedCategory === cat.slug ? 'bg-primary-600 text-white' : 'text-gray-400 hover:bg-dark-700'
                    }`}
                  >
                    {language === 'en' ? cat.name_en : cat.name_zh}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-400 text-lg">{language === 'en' ? 'No products found' : '暂无产品'}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div key={product.id} className="card group hover:border-primary-500/50 transition-all">
                    <Link to={`/product/${product.slug}`}>
                      <div className="aspect-square bg-dark-900 rounded-lg mb-4 overflow-hidden">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name_zh} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-gray-600">
                            {language === 'en' ? product.name_en : product.name_zh}
                          </div>
                        )}
                      </div>
                    </Link>

                    <Link to={`/product/${product.slug}`}>
                      <h3 className="font-semibold mb-1 group-hover:text-primary-400 transition">
                        {language === 'en' ? product.name_en : product.name_zh}
                      </h3>
                    </Link>

                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs text-gray-500">{product.brand}</span>
                      <span className="text-xs text-gray-600">|</span>
                      <span className="text-xs text-gray-500">{product.origin}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-primary-500 font-bold text-lg">
                          {product.currency} {product.price}
                        </span>
                        {product.vip_price && (
                          <span className="text-xs text-gray-500 ml-2">
                            VIP: {product.currency} {product.vip_price}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => addToCart(product)}
                        className="p-2 bg-primary-600 hover:bg-primary-500 rounded-lg transition"
                      >
                        <ShoppingCart className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Products;
