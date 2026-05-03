import React, { useState, useEffect } from 'react';
import adminApi from '../utils/api';
import { Search, CheckCircle, XCircle, Truck, Package, Clock } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const res = await adminApi.get('/admin/orders', { params });
      setOrders(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status, trackingNumber = '', trackingUrl = '') => {
    try {
      await adminApi.put(`/orders/${id}/status`, {
        status,
        tracking_number: trackingNumber,
        tracking_url: trackingUrl,
      });
      fetchOrders();
      setSelectedOrder(null);
    } catch (error) {
      console.error(error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'confirmed': return <CheckCircle className="w-5 h-5 text-blue-500" />;
      case 'processing': return <Package className="w-5 h-5 text-blue-500" />;
      case 'shipped': return <Truck className="w-5 h-5 text-purple-500" />;
      case 'delivered': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'cancelled': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const statusOptions = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  const filteredOrders = orders.filter(o =>
    o.order_number?.toLowerCase().includes(search.toLowerCase()) ||
    o.username?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Orders</h1>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders..."
            className="admin-input pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="admin-input w-48"
        >
          <option value="">All Status</option>
          {statusOptions.map(s => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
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
                <th className="pb-3 pr-4">Order #</th>
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4">Amount</th>
                <th className="pb-3 pr-4">Payment</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-b border-gray-700/50 hover:bg-gray-700/30">
                  <td className="py-3 pr-4 font-mono">{order.order_number}</td>
                  <td className="py-3 pr-4">{order.username || 'Guest'}</td>
                  <td className="py-3 pr-4">{order.currency} {order.final_amount}</td>
                  <td className="py-3 pr-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      order.payment_status === 'paid' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {order.payment_status}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(order.order_status)}
                      <span className="capitalize">{order.order_status}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-gray-400">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-blue-400 hover:text-blue-300 text-sm"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-gray-800 rounded-xl border border-gray-700 w-full max-w-lg">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold">Order {selectedOrder.order_number}</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Customer</p>
                  <p>{selectedOrder.username || 'Guest'}</p>
                </div>
                <div>
                  <p className="text-gray-500">Email</p>
                  <p>{selectedOrder.email || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-500">Total</p>
                  <p className="text-lg font-bold text-blue-400">{selectedOrder.currency} {selectedOrder.final_amount}</p>
                </div>
                <div>
                  <p className="text-gray-500">Payment Method</p>
                  <p>{selectedOrder.payment_method}</p>
                </div>
              </div>

              <div>
                <p className="text-gray-500 text-sm mb-1">Shipping Address</p>
                <p className="text-sm bg-gray-900 p-3 rounded-lg">{selectedOrder.shipping_address || 'N/A'}</p>
              </div>

              {selectedOrder.tracking_number && (
                <div>
                  <p className="text-gray-500 text-sm mb-1">Tracking</p>
                  <p className="text-sm">{selectedOrder.tracking_number}</p>
                </div>
              )}

              <div>
                <p className="text-gray-500 text-sm mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {statusOptions.map((status) => (
                    <button
                      key={status}
                      onClick={() => {
                        if (status === 'shipped') {
                          const tracking = prompt('Enter tracking number (optional):');
                          updateStatus(selectedOrder.id, status, tracking || '');
                        } else {
                          updateStatus(selectedOrder.id, status);
                        }
                      }}
                      className={`px-3 py-1 rounded-lg text-sm transition ${
                        selectedOrder.order_status === status
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                      }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-gray-700 flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
