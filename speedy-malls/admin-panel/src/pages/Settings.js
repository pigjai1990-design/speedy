import React from 'react';
import { Globe, DollarSign, Palette, Shield } from 'lucide-react';

const Settings = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="admin-card">
          <div className="flex items-center gap-3 mb-4">
            <Globe className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-bold">Regional Settings</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Default Region</label>
              <select className="admin-input">
                <option value="CN">China (CNY)</option>
                <option value="EU">Europe (GBP)</option>
                <option value="HK">Hong Kong (HKD)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Default Language</label>
              <select className="admin-input">
                <option value="zh-CN">简体中文</option>
                <option value="zh-HK">繁體中文</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>

        <div className="admin-card">
          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="w-6 h-6 text-green-400" />
            <h2 className="text-xl font-bold">Payment Settings</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">USDT Wallet Address (TRC-20)</label>
              <input type="text" className="admin-input" placeholder="TX..." />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">PayPal Client ID</label>
              <input type="text" className="admin-input" placeholder="Client ID..." />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">WeChat Pay Merchant ID</label>
              <input type="text" className="admin-input" placeholder="MCH ID..." />
            </div>
          </div>
        </div>

        <div className="admin-card">
          <div className="flex items-center gap-3 mb-4">
            <Palette className="w-6 h-6 text-purple-400" />
            <h2 className="text-xl font-bold">Site Settings</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Site Name</label>
              <input type="text" className="admin-input" defaultValue="SPEEDY-MALLS" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Site URL</label>
              <input type="url" className="admin-input" defaultValue="https://speedy-mallss.com" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Contact Email</label>
              <input type="email" className="admin-input" defaultValue="support@speedy-mallss.com" />
            </div>
          </div>
        </div>

        <div className="admin-card">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-6 h-6 text-red-400" />
            <h2 className="text-xl font-bold">Security</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Rate Limiting</span>
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">Enabled</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">JWT Token Expiry</span>
              <span className="text-gray-400 text-sm">7 days</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Admin Token Expiry</span>
              <span className="text-gray-400 text-sm">1 day</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button className="admin-btn">Save All Changes</button>
      </div>
    </div>
  );
};

export default Settings;
