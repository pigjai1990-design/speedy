import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import SEO from '../components/SEO';
import api from '../utils/api';
import { CreditCard, Wallet, MessageCircle, ArrowLeft, Check } from 'lucide-react';

const Checkout = () => {
  const { language, cart, getCartTotal, currency, region, user, clearCart } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderData, setOrderData] = useState(null);

  const total = getCartTotal();

  if (cart.length === 0 && !orderComplete) {
    navigate('/cart');
    return null;
  }

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const items = cart.map(item => ({
        product_id: item.id,
        product_name: item.name,
        quantity: item.quantity,
      }));

      const orderRes = await api.post('/orders', {
        user_id: user?.id,
        items,
        region,
        currency,
        shipping_address: shippingAddress,
        payment_method: paymentMethod,
      });

      // Process payment
      let paymentRes;
      if (paymentMethod === 'USDT_TRC20') {
        paymentRes = await api.post('/payments/usdt', {
          order_id: orderRes.data.order.id,
          amount: total,
          currency,
        });
      } else if (paymentMethod === 'PayPal') {
        paymentRes = await api.post('/payments/paypal', {
          order_id: orderRes.data.order.id,
          amount: total,
          currency,
        });
      } else if (paymentMethod === 'WeChatPay_HK') {
        paymentRes = await api.post('/payments/wechatpay', {
          order_id: orderRes.data.order.id,
          amount: total,
          currency,
        });
      }

      setOrderData({
        order: orderRes.data.order,
        payment: paymentRes?.data,
      });
      setOrderComplete(true);
      clearCart();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-8 h-8 text-green-500" />
        </div>
        <h1 className="text-3xl font-bold mb-4">{t('orderSuccess', language)}</h1>
        <p className="text-gray-400 mb-2">{t('orderNumber', language)}: <span className="text-white font-mono">{orderData?.order?.order_number}</span></p>
        <p className="text-gray-400 mb-8">
          {language === 'en' ? 'Please complete the payment using your selected method.' : '请使用您选择的支付方式完成付款。'}
        </p>

        {orderData?.payment && (
          <div className="card mb-8 text-left">
            <h3 className="font-semibold mb-4">{t('paymentMethod', language)}</h3>
            {orderData.payment.payment_method === 'USDT_TRC20' && (
              <div className="space-y-2">
                <p className="text-sm text-gray-400">{language === 'en' ? 'Send' : '发送'} {total} USDT (TRC-20) {language === 'en' ? 'to' : '到'}:</p>
                <code className="block p-3 bg-dark-900 rounded-lg text-primary-400 break-all">{orderData.payment.payment_address}</code>
                <p className="text-xs text-gray-500">{language === 'en' ? 'Expires in' : '过期时间'}: {Math.floor(orderData.payment.expires_in / 60)} {language === 'en' ? 'minutes' : '分钟'}</p>
              </div>
            )}
            {orderData.payment.payment_method === 'PayPal' && (
              <a 
                href={orderData.payment.redirect_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn-primary inline-block"
              >
                {language === 'en' ? 'Pay with PayPal' : '使用PayPal支付'}
              </a>
            )}
            {orderData.payment.payment_method === 'WeChatPay_HK' && (
              <div className="space-y-2">
                <p className="text-sm text-gray-400">{language === 'en' ? 'Scan QR code with WeChat' : '使用微信扫描二维码'}</p>
                <div className="w-48 h-48 bg-white mx-auto rounded-lg flex items-center justify-center">
                  <span className="text-gray-800 text-xs">QR Code</span>
                </div>
              </div>
            )}
          </div>
        )}

        <button onClick={() => navigate('/')} className="btn-primary">
          {language === 'en' ? 'Back to Home' : '返回首页'}
        </button>
      </div>
    );
  }

  return (
    <>
      <SEO title={language === 'en' ? 'Checkout' : '结算'} url="/checkout" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/cart')}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          {language === 'en' ? 'Back to Cart' : '返回购物车'}
        </button>

        <h1 className="text-3xl font-bold mb-8">{language === 'en' ? 'Checkout' : '结算'}</h1>

        {/* Steps */}
        <div className="flex items-center gap-4 mb-8">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-primary-500' : 'text-gray-500'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-dark-800'}`}>1</div>
            <span className="hidden sm:inline">{t('shippingAddress', language)}</span>
          </div>
          <div className="flex-1 h-px bg-gray-800" />
          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-primary-500' : 'text-gray-500'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-dark-800'}`}>2</div>
            <span className="hidden sm:inline">{t('paymentMethod', language)}</span>
          </div>
          <div className="flex-1 h-px bg-gray-800" />
          <div className={`flex items-center gap-2 ${step >= 3 ? 'text-primary-500' : 'text-gray-500'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 3 ? 'bg-primary-600 text-white' : 'bg-dark-800'}`}>3</div>
            <span className="hidden sm:inline">{language === 'en' ? 'Confirm' : '确认'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Shipping */}
            {step === 1 && (
              <div className="card">
                <h2 className="text-xl font-bold mb-4">{t('shippingAddress', language)}</h2>
                <textarea
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="input-field min-h-[120px]"
                  placeholder={language === 'en' ? 'Enter your full shipping address...' : '请输入完整的收货地址...'}
                  required
                />
                <button
                  onClick={() => shippingAddress && setStep(2)}
                  disabled={!shippingAddress}
                  className="mt-4 btn-primary w-full disabled:opacity-50"
                >
                  {language === 'en' ? 'Continue' : '继续'}
                </button>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="card">
                <h2 className="text-xl font-bold mb-4">{t('paymentMethod', language)}</h2>
                <div className="space-y-3">
                  <button
                    onClick={() => setPaymentMethod('USDT_TRC20')}
                    className={`w-full p-4 rounded-lg border-2 transition flex items-center gap-4 ${
                      paymentMethod === 'USDT_TRC20' ? 'border-primary-500 bg-primary-500/10' : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <Wallet className="w-8 h-8 text-primary-500" />
                    <div className="text-left">
                      <p className="font-semibold">{t('usdtPayment', language)}</p>
                      <p className="text-sm text-gray-400">TRC-20 Network</p>
                    </div>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('PayPal')}
                    className={`w-full p-4 rounded-lg border-2 transition flex items-center gap-4 ${
                      paymentMethod === 'PayPal' ? 'border-primary-500 bg-primary-500/10' : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <CreditCard className="w-8 h-8 text-blue-500" />
                    <div className="text-left">
                      <p className="font-semibold">{t('paypalPayment', language)}</p>
                      <p className="text-sm text-gray-400">Credit Card / PayPal Balance</p>
                    </div>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('WeChatPay_HK')}
                    className={`w-full p-4 rounded-lg border-2 transition flex items-center gap-4 ${
                      paymentMethod === 'WeChatPay_HK' ? 'border-primary-500 bg-primary-500/10' : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <MessageCircle className="w-8 h-8 text-green-500" />
                    <div className="text-left">
                      <p className="font-semibold">{t('wechatPayment', language)}</p>
                      <p className="text-sm text-gray-400">WeChat Pay Hong Kong</p>
                    </div>
                  </button>
                </div>

                <div className="flex gap-4 mt-6">
                  <button onClick={() => setStep(1)} className="flex-1 btn-secondary">
                    {language === 'en' ? 'Back' : '返回'}
                  </button>
                  <button
                    onClick={() => paymentMethod && setStep(3)}
                    disabled={!paymentMethod}
                    className="flex-1 btn-primary disabled:opacity-50"
                  >
                    {language === 'en' ? 'Continue' : '继续'}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Confirm */}
            {step === 3 && (
              <div className="card">
                <h2 className="text-xl font-bold mb-4">{language === 'en' ? 'Order Confirmation' : '订单确认'}</h2>

                <div className="space-y-4 mb-6">
                  <div className="bg-dark-900 p-4 rounded-lg">
                    <p className="text-sm text-gray-500 mb-1">{t('shippingAddress', language)}</p>
                    <p className="text-sm">{shippingAddress}</p>
                  </div>

                  <div className="bg-dark-900 p-4 rounded-lg">
                    <p className="text-sm text-gray-500 mb-1">{t('paymentMethod', language)}</p>
                    <p className="text-sm font-semibold">
                      {paymentMethod === 'USDT_TRC20' && t('usdtPayment', language)}
                      {paymentMethod === 'PayPal' && t('paypalPayment', language)}
                      {paymentMethod === 'WeChatPay_HK' && t('wechatPayment', language)}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep(2)} className="flex-1 btn-secondary">
                    {language === 'en' ? 'Back' : '返回'}
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="flex-1 btn-primary disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mx-auto" />
                    ) : (
                      language === 'en' ? 'Place Order' : '提交订单'
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <h3 className="font-bold mb-4">{t('orderSummary', language)}</h3>
              <div className="space-y-3 mb-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-400">{item.name} x{item.quantity}</span>
                    <span>{item.currency} {(item.vip_price || item.price) * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-700 pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>{t('total', language)}</span>
                  <span className="text-primary-500">{currency} {total}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Checkout;
