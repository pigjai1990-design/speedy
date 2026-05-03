import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import SEO from '../components/SEO';
import { Home } from 'lucide-react';

const NotFound = () => {
  const { language } = useStore();

  return (
    <>
      <SEO title="404" description="Page not found" />

      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-8xl font-bold text-primary-500 mb-4">404</h1>
          <h2 className="text-2xl font-bold mb-4">
            {language === 'en' ? 'Page Not Found' : '页面未找到'}
          </h2>
          <p className="text-gray-400 mb-8">
            {language === 'en' ? 'The page you are looking for does not exist.' : '您查找的页面不存在。'}
          </p>
          <Link to="/" className="btn-primary inline-flex items-center gap-2">
            <Home className="w-5 h-5" />
            {language === 'en' ? 'Back to Home' : '返回首页'}
          </Link>
        </div>
      </div>
    </>
  );
};

export default NotFound;
