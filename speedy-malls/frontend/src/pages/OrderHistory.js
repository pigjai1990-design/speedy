import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import SEO from '../components/SEO';
import api from '../utils/api';
import { Package, Truck, CheckCircle, Clock, XCircle } from 'lucide-react';

const OrderHistory = () => {
  const { language, user } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const res = await api.get(`/orders/user/${user.id}`);
      setOrders(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'confirmed': return <CheckCircle className="w-5 h-5 text-blue-500" />;
      case 'processing': return <Package className="w-5 h-5 text-primary-500" />;
      case 'shipped': return <Truck className="w-5 h-5 text-purple-500" />;
      case 'delivered': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'cancelled': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusText = (status) => {
    return t(status, language) || status;
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-400">{language === 'en' ? 'Please login to view your orders' : '请登录查看订单'}</p>
        <Link to="/login" className="btn-primary inline-block mt-4">{t('login', language)}</Link>
      </div>
    );
  }

  return (
    <>
      <SEO title={t('orders', language)} url="/orders" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">{t('orders', language)}</h1>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">{language === 'en' ? 'No orders yet' : '暂无订单'}</p>
            <Link to="/products" className="btn-primary inline-block mt-4">
              {t('continueShopping', language)}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="card">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">{t('orderNumber', language)}</p>
                    <p className="font-mono font-semibold">{order.order_number}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-2 md:mt-0">
                    {getStatusIcon(order.order_status)}
                    <span className="font-medium">{getStatusText(order.order_status)}</span>
                  </div>
                </div>

                <div className="border-t border-gray-800 pt-4">
                  <div className="space-y-2">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-400">{item.product_name} x{item.quantity}</span>
                        <span>{order.currency} {item.total_price}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-800">
                    <div>
                      <p className="text-sm text-gray-500">{order.created_at && new Date(order.created_at).toLocaleDateString()}</p>
                      {order.tracking_number && (
                        <p className="text-sm text-primary-500">
                          {t('tracking', language)}: {order.tracking_number}
                        </p>
                      )}
                    </div>
                    <p className="text-lg font-bold text-primary-500">
                      {order.currency} {order.final_amount}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default OrderHistory;
