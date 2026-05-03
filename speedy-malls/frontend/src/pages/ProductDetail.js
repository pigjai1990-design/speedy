import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import SEO from '../components/SEO';
import api from '../utils/api';
import { ShoppingCart, ArrowLeft, Minus, Plus, Check } from 'lucide-react';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { language, region, addToCart, user } = useStore();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [slug, region]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/products/${slug}`, { params: { region } });
      setProduct(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const getPrice = () => {
    if (!product) return 0;
    if (user?.user_level === 'svip' && product.svip_price) return product.svip_price;
    if (user?.user_level === 'vip' && product.vip_price) return product.vip_price;
    return product.price;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-400 text-lg">{language === 'en' ? 'Product not found' : '产品不存在'}</p>
      </div>
    );
  }

  const productName = language === 'en' ? product.name_en : product.name_zh;

  return (
    <>
      <SEO 
        title={productName}
        description={language === 'en' ? product.description_en : product.description_zh}
        keywords={`${product.brand}, ${productName}, cigarettes, buy online`}
        url={`/product/${slug}`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          {language === 'en' ? 'Back' : '返回'}
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Image */}
          <div className="aspect-square bg-dark-800 rounded-2xl overflow-hidden">
            {product.image_url ? (
              <img src={product.image_url} alt={productName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                <span className="text-2xl text-gray-600">{productName}</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-primary-600/20 text-primary-400 text-sm rounded-full">
                  {product.category_name}
                </span>
                <span className="text-gray-500 text-sm">{product.brand}</span>
              </div>
              <h1 className="text-3xl font-bold mb-2">{productName}</h1>
              <p className="text-gray-400">{language === 'en' ? product.description_en : product.description_zh}</p>
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="card py-4">
                <span className="text-gray-500 text-sm block mb-1">{t('origin', language)}</span>
                <span className="font-semibold">{product.origin}</span>
              </div>
              <div className="card py-4">
                <span className="text-gray-500 text-sm block mb-1">{t('tarContent', language)}</span>
                <span className="font-semibold">{product.tar_content}</span>
              </div>
            </div>

            {/* Price */}
            <div className="card">
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-bold text-primary-500">
                  {product.currency} {getPrice()}
                </span>
                <span className="text-gray-500">/ {language === 'en' ? 'carton' : '条'}</span>
              </div>

              {user?.user_level === 'vip' && product.vip_price && (
                <p className="text-sm text-primary-400">{language === 'en' ? 'VIP Price applied' : '已应用VIP价格'}</p>
              )}
              {user?.user_level === 'svip' && product.svip_price && (
                <p className="text-sm text-primary-400">{language === 'en' ? 'SVIP Price applied' : '已应用SVIP价格'}</p>
              )}
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-dark-800 rounded-lg border border-gray-700">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 hover:bg-dark-700 transition"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="px-4 font-semibold min-w-[3rem] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3 hover:bg-dark-700 transition"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className={`flex-1 py-3 px-6 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${
                  added 
                    ? 'bg-green-600 hover:bg-green-500' 
                    : 'bg-primary-600 hover:bg-primary-500'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-5 h-5" />
                    {language === 'en' ? 'Added!' : '已添加!'}
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    {t('addToCart', language)}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDetail;
