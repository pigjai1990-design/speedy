import React, { useState, useEffect } from 'react';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import SEO from '../components/SEO';
import api from '../utils/api';
import { User, Mail, MessageCircle, Phone, Globe, Crown, Star, Award } from 'lucide-react';

const Profile = () => {
  const { language, user, setUser } = useStore();
  const [formData, setFormData] = useState({
    telegram: '',
    whatsapp: '',
    language: 'zh-CN',
    currency: 'CNY',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        telegram: user.telegram || '',
        whatsapp: user.whatsapp || '',
        language: user.language || 'zh-CN',
        currency: user.currency || 'CNY',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put('/auth/profile', formData);
      setUser({ ...user, ...res.data.user });
      setMessage(language === 'en' ? 'Profile updated successfully' : '资料更新成功');
    } catch (error) {
      setMessage(language === 'en' ? 'Update failed' : '更新失败');
    } finally {
      setLoading(false);
    }
  };

  const getLevelIcon = () => {
    switch (user?.user_level) {
      case 'vip': return <Star className="w-6 h-6 text-yellow-500" />;
      case 'svip': return <Crown className="w-6 h-6 text-purple-500" />;
      default: return <Award className="w-6 h-6 text-gray-500" />;
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-400">{language === 'en' ? 'Please login to view your profile' : '请登录查看个人资料'}</p>
      </div>
    );
  }

  return (
    <>
      <SEO title={t('profile', language)} url="/profile" />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">{t('profile', language)}</h1>

        {/* User Info Card */}
        <div className="card mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{user.username}</h2>
              <div className="flex items-center gap-2 mt-1">
                {getLevelIcon()}
                <span className="text-sm text-gray-400">
                  {t('memberLevel', language)}: {t(user.user_level, language)}
                </span>
              </div>
              {user.discount_rate > 0 && (
                <p className="text-sm text-primary-500 mt-1">
                  {t('discount', language)}: {user.discount_rate * 100}%
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-400">
              <Mail className="w-4 h-4" />
              {user.email}
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <Globe className="w-4 h-4" />
              {user.region}
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4">{language === 'en' ? 'Edit Profile' : '编辑资料'}</h3>

          {message && (
            <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 text-sm">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('telegram', language)}</label>
              <div className="relative">
                <MessageCircle className="absolute left-3 top-3.5 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  value={formData.telegram}
                  onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
                  className="input-field pl-10"
                  placeholder="@username"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">{t('whatsapp', language)}</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3.5 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="input-field pl-10"
                  placeholder="+852 0000 0000"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">{language === 'en' ? 'Language' : '语言'}</label>
              <select
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="input-field"
              >
                <option value="zh-CN">简体中文</option>
                <option value="zh-HK">繁體中文</option>
                <option value="en">English</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mx-auto" />
              ) : (
                language === 'en' ? 'Save Changes' : '保存更改'
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Profile;
