import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import { Mail, MessageCircle, Phone } from 'lucide-react';

const Footer = () => {
  const { language } = useStore();

  return (
    <footer className="bg-dark-900 border-t border-gray-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">SM</span>
              </div>
              <span className="text-lg font-bold">SPEEDY-MALLS</span>
            </div>
            <p className="text-gray-400 text-sm">{t('slogan', language)}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">{language === 'en' ? 'Quick Links' : '快速链接'}</h3>
            <ul className="space-y-2">
              <li><Link to="/products" className="text-gray-400 hover:text-white text-sm">{t('products', language)}</Link></li>
              <li><Link to="/articles" className="text-gray-400 hover:text-white text-sm">{t('articles', language)}</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-white text-sm">{t('contact', language)}</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">{language === 'en' ? 'Support' : '客服支持'}</h3>
            <ul className="space-y-2">
              <li className="flex items-center space-x-2 text-gray-400 text-sm">
                <MessageCircle className="w-4 h-4" />
                <span>Telegram: @speedymall</span>
              </li>
              <li className="flex items-center space-x-2 text-gray-400 text-sm">
                <Phone className="w-4 h-4" />
                <span>WhatsApp: +852 0000 0000</span>
              </li>
              <li className="flex items-center space-x-2 text-gray-400 text-sm">
                <Mail className="w-4 h-4" />
                <span>support@speedy-mallss.com</span>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-semibold mb-4">{language === 'en' ? 'Legal' : '法律信息'}</h3>
            <ul className="space-y-2">
              <li className="text-gray-400 text-sm">{language === 'en' ? 'Terms of Service' : '服务条款'}</li>
              <li className="text-gray-400 text-sm">{language === 'en' ? 'Privacy Policy' : '隐私政策'}</li>
              <li className="text-gray-400 text-sm">{language === 'en' ? 'Age Verification 18+' : '年龄验证 18+'}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-500 text-sm">
            © 2024 SPEEDY-MALLSS.COM. {language === 'en' ? 'All rights reserved.' : '版权所有。'}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
