import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import SEO from '../components/SEO';
import { Truck, Shield, CreditCard, Headphones, ArrowRight, Star } from 'lucide-react';

const Home = () => {
  const { language } = useStore();

  const features = [
    { icon: Truck, title: t('globalDelivery', language), desc: language === 'en' ? 'Ship to China, Europe & Hong Kong' : '配送至中国、欧洲及香港' },
    { icon: Shield, title: t('authenticProducts', language), desc: language === 'en' ? '100% genuine products guaranteed' : '100%正品保证' },
    { icon: CreditCard, title: t('securePayment', language), desc: language === 'en' ? 'USDT, PayPal, WeChat Pay supported' : '支持USDT、PayPal、微信支付' },
    { icon: Headphones, title: t('customerService', language), desc: language === 'en' ? '24/7 via Telegram & WhatsApp' : 'Telegram及WhatsApp全天候客服' },
  ];

  const featuredProducts = [
    { id: 1, name: 'Marlboro Red', price: 320, currency: 'CNY', image: '/images/marlboro.jpg', rating: 4.8 },
    { id: 2, name: '七星 Seven Stars', price: 280, currency: 'CNY', image: '/images/sevenstars.jpg', rating: 4.7 },
    { id: 3, name: 'Dunhill International', price: 450, currency: 'CNY', image: '/images/dunhill.jpg', rating: 4.9 },
    { id: 4, name: 'Davidoff Classic', price: 380, currency: 'CNY', image: '/images/davidoff.jpg', rating: 4.6 },
  ];

  return (
    <>
      <SEO 
        title={language === 'en' ? 'Home' : '首页'}
        description={language === 'en' ? 'Buy premium cigarettes online. Global delivery to China, Europe & Hong Kong.' : '在线购买优质香烟。全球配送至中国、欧洲及香港。'}
        keywords="cigarettes, buy cigarettes, tobacco online, marlboro, seven stars, dunhill, davidoff"
        url="/"
      />

      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/20 via-dark-950 to-dark-950" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1920')] bg-cover bg-center opacity-10" />

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary-400 to-white bg-clip-text text-transparent">
            SPEEDY-MALLS
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 mb-8">
            {t('slogan', language)}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/products" className="btn-primary text-lg flex items-center justify-center gap-2">
              {t('featuredProducts', language)}
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/articles" className="btn-secondary text-lg">
              {t('latestArticles', language)}
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">{t('whyChooseUs', language)}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card text-center hover:border-primary-500/50 transition-all">
                <feature.icon className="w-12 h-12 text-primary-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 px-4 bg-dark-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold">{t('featuredProducts', language)}</h2>
            <Link to="/products" className="text-primary-500 hover:text-primary-400 flex items-center gap-1">
              {t('viewAll', language)} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Link to={`/product/${product.name.toLowerCase().replace(/\s+/g, '-')}`} key={product.id} className="card group hover:border-primary-500/50 transition-all">
                <div className="aspect-square bg-dark-900 rounded-lg mb-4 overflow-hidden">
                  <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-gray-600">
                    {product.name}
                  </div>
                </div>
                <h3 className="font-semibold mb-2 group-hover:text-primary-400 transition">{product.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-primary-500 font-bold">{product.currency} {product.price}</span>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm text-gray-400">{product.rating}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">
            {language === 'en' ? 'Ready to Order?' : '准备下单？'}
          </h2>
          <p className="text-gray-400 mb-8">
            {language === 'en' 
              ? 'Join thousands of satisfied customers worldwide. Register now and get access to exclusive deals.'
              : '加入全球数千名满意客户。立即注册，获取独家优惠。'}
          </p>
          <Link to="/register" className="btn-primary text-lg inline-block">
            {language === 'en' ? 'Create Account' : '创建账户'}
          </Link>
        </div>
      </section>
    </>
  );
};

export default Home;
