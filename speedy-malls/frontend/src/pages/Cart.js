import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import SEO from '../components/SEO';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

const Cart = () => {
  const { language, cart, updateQuantity, removeFromCart, getCartTotal, currency } = useStore();
  const navigate = useNavigate();

  const total = getCartTotal();

  if (cart.length === 0) {
    return (
      <>
        <SEO title={t('cart', language)} url="/cart" />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <ShoppingBag className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">{t('emptyCart', language)}</h2>
          <p className="text-gray-400 mb-6">{language === 'en' ? 'Browse our products and add items to your cart' : '浏览我们的产品并添加商品到购物车'}</p>
          <Link to="/products" className="btn-primary inline-block">
            {t('continueShopping', language)}
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO title={t('cart', language)} url="/cart" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">{t('cart', language)}</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="flex-1 space-y-4">
            {cart.map((item) => (
              <div key={item.id} className="card flex items-center gap-4">
                <div className="w-24 h-24 bg-dark-900 rounded-lg flex-shrink-0 overflow-hidden">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-xs text-gray-600">
                      {item.name}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{item.name}</h3>
                  <p className="text-gray-500 text-sm">{item.brand}</p>
                  <p className="text-primary-500 font-bold mt-1">
                    {item.currency} {item.vip_price || item.price}
                  </p>
                </div>

                <div className="flex items-center bg-dark-900 rounded-lg border border-gray-700">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-2 hover:bg-dark-700 transition"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 font-semibold min-w-[2rem] text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-2 hover:bg-dark-700 transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-right min-w-[80px]">
                  <p className="font-bold">{item.currency} {(item.vip_price || item.price) * item.quantity}</p>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="card sticky top-24">
              <h2 className="text-xl font-bold mb-4">{t('orderSummary', language)}</h2>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-gray-400">
                  <span>{language === 'en' ? 'Subtotal' : '小计'}</span>
                  <span>{currency} {total}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>{language === 'en' ? 'Shipping' : '运费'}</span>
                  <span>{language === 'en' ? 'Calculated at checkout' : '结算时计算'}</span>
                </div>
              </div>

              <div className="border-t border-gray-700 pt-4 mb-6">
                <div className="flex justify-between text-lg font-bold">
                  <span>{t('total', language)}</span>
                  <span className="text-primary-500">{currency} {total}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full btn-primary flex items-center justify-center gap-2"
              >
                {t('checkout', language)}
                <ArrowRight className="w-5 h-5" />
              </button>

              <Link to="/products" className="block text-center mt-4 text-gray-400 hover:text-white text-sm">
                {t('continueShopping', language)}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Cart;
