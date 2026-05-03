import React, { useState, useEffect } from 'react';
import adminApi from '../utils/api';
import { 
  Users, ShoppingCart, Package, FileText, MessageSquare, 
  DollarSign, TrendingUp, TrendingDown 
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await adminApi.get('/admin/dashboard');
      setStats(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Users', value: stats?.total_users || 0, icon: Users, color: 'blue' },
    { label: 'Total Orders', value: stats?.total_orders || 0, icon: ShoppingCart, color: 'green' },
    { label: 'Pending Orders', value: stats?.pending_orders || 0, icon: Package, color: 'yellow' },
    { label: 'Total Products', value: stats?.total_products || 0, icon: Package, color: 'purple' },
    { label: 'Total Articles', value: stats?.total_articles || 0, icon: FileText, color: 'pink' },
    { label: 'Unread Messages', value: stats?.unread_messages || 0, icon: MessageSquare, color: 'red' },
  ];

  const colorClasses = {
    blue: 'bg-blue-500/20 text-blue-400',
    green: 'bg-green-500/20 text-green-400',
    yellow: 'bg-yellow-500/20 text-yellow-400',
    purple: 'bg-purple-500/20 text-purple-400',
    pink: 'bg-pink-500/20 text-pink-400',
    red: 'bg-red-500/20 text-red-400',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="admin-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">{stat.label}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[stat.color]}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Card */}
      <div className="admin-card mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Total Revenue</h2>
          <div className="flex items-center gap-2 text-green-400">
            <TrendingUp className="w-5 h-5" />
            <span className="text-sm">All time</span>
          </div>
        </div>
        <p className="text-4xl font-bold">${stats?.total_revenue || 0}</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="admin-card">
          <h3 className="font-bold mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <a href="/products" className="block p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition">
              Add New Product
            </a>
            <a href="/articles" className="block p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition">
              Publish Article
            </a>
            <a href="/orders" className="block p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition">
              View Pending Orders
            </a>
          </div>
        </div>

        <div className="admin-card">
          <h3 className="font-bold mb-4">System Status</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Database</span>
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">Online</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">API Server</span>
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">Online</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Payment Gateway</span>
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">Online</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
