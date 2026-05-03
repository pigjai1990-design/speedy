import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import { Search, ShoppingCart, User, Menu, X, Globe, ChevronDown } from 'lucide-react';

const Header = () => {
  const { user, isAuthenticated, logout, cart, language, setLanguage, region, setRegion } = useStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const languages = [
    { code: 'zh-CN', label: '简体', flag: '🇨🇳' },
    { code: 'zh-HK', label: '繁體', flag: '🇭🇰' },
    { code: 'en', label: 'EN', flag: '🇬🇧' },
  ];

  const regions = [
    { code: 'CN', label: '中国', currency: 'CNY' },
    { code: 'EU', label: 'Europe', currency: 'GBP' },
    { code: 'HK', label: '香港', currency: 'HKD' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-dark-900/95 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">SM</span>
            </div>
            <span className="text-xl font-bold text-white">SPEEDY-MALLS</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-300 hover:text-white transition">{t('home', language)}</Link>
            <Link to="/products" className="text-gray-300 hover:text-white transition">{t('products', language)}</Link>
            <Link to="/articles" className="text-gray-300 hover:text-white transition">{t('articles', language)}</Link>
            <Link to="/contact" className="text-gray-300 hover:text-white transition">{t('contact', language)}</Link>
          </nav>

          {/* Search */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('search', language)}
                className="w-64 pl-10 pr-4 py-2 bg-dark-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
            </div>
          </form>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {/* Region Selector */}
            <div className="relative">
              <button
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center space-x-1 text-gray-300 hover:text-white"
              >
                <Globe className="w-5 h-5" />
                <span className="text-sm">{regions.find(r => r.code === region)?.label}</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {isLangOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-dark-800 border border-gray-700 rounded-lg shadow-xl py-2">
                  <div className="px-4 py-2 text-xs text-gray-500 uppercase">{language === 'en' ? 'Region' : '地区'}</div>
                  {regions.map((r) => (
                    <button
                      key={r.code}
                      onClick={() => { setRegion(r.code); setIsLangOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-dark-700 ${region === r.code ? 'text-primary-500' : 'text-gray-300'}`}
                    >
                      {r.label} ({r.currency})
                    </button>
                  ))}
                  <div className="border-t border-gray-700 my-2" />
                  <div className="px-4 py-2 text-xs text-gray-500 uppercase">{language === 'en' ? 'Language' : '语言'}</div>
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => { setLanguage(l.code); setIsLangOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-dark-700 ${language === l.code ? 'text-primary-500' : 'text-gray-300'}`}
                    >
                      {l.flag} {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cart */}
            <Link to="/cart" className="relative text-gray-300 hover:text-white">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-primary-600 rounded-full text-xs flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User */}
            {isAuthenticated ? (
              <div className="relative group">
                <button className="flex items-center space-x-1 text-gray-300 hover:text-white">
                  <User className="w-5 h-5" />
                  <span className="text-sm hidden lg:block">{user?.username}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-dark-800 border border-gray-700 rounded-lg shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  <Link to="/profile" className="block px-4 py-2 text-sm text-gray-300 hover:bg-dark-700">{t('profile', language)}</Link>
                  <Link to="/orders" className="block px-4 py-2 text-sm text-gray-300 hover:bg-dark-700">{t('orders', language)}</Link>
                  <button
                    onClick={() => { logout(); navigate('/'); }}
                    className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-dark-700"
                  >
                    {t('logout', language)}
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="text-gray-300 hover:text-white">
                <User className="w-5 h-5" />
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-gray-300 hover:text-white"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-dark-800 border-t border-gray-700">
          <div className="px-4 py-3 space-y-2">
            <Link to="/" className="block py-2 text-gray-300">{t('home', language)}</Link>
            <Link to="/products" className="block py-2 text-gray-300">{t('products', language)}</Link>
            <Link to="/articles" className="block py-2 text-gray-300">{t('articles', language)}</Link>
            <Link to="/contact" className="block py-2 text-gray-300">{t('contact', language)}</Link>
            <form onSubmit={handleSearch} className="py-2">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('search', language)}
                  className="w-full pl-10 pr-4 py-2 bg-dark-900 border border-gray-700 rounded-lg text-sm"
                />
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
