import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import SEO from '../components/SEO';
import api from '../utils/api';
import { Calendar, Eye, ArrowRight, Tag } from 'lucide-react';

const Articles = () => {
  const { language } = useStore();
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchCategories();
    fetchArticles();
  }, [selectedCategory, page, language]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/articles/categories/all');
      setCategories(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const params = {
        lang: language,
        page,
        limit: 12,
        ...(selectedCategory && { category: selectedCategory }),
      };
      const res = await api.get('/articles', { params });
      setArticles(res.data.articles);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO 
        title={t('articles', language)}
        description={language === 'en' 
          ? 'Latest cigarette industry news, brand stories, reviews and buying guides. Stay updated with SPEEDY-MALLS.'
          : '最新香烟行业资讯、品牌故事、评测和购买指南。关注SPEEDY-MALLS获取最新动态。'}
        keywords="香烟资讯, 烟草新闻, cigarette news, tobacco industry, brand stories, cigarette reviews"
        url="/articles"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-4">{t('latestArticles', language)}</h1>
          <p className="text-gray-400 text-lg">
            {language === 'en' 
              ? 'Discover the latest news, reviews and insights from the tobacco industry.'
              : '探索烟草行业的最新新闻、评测和见解。'}
          </p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => { setSelectedCategory(''); setPage(1); }}
            className={`px-4 py-2 rounded-full text-sm transition ${
              !selectedCategory 
                ? 'bg-primary-600 text-white' 
                : 'bg-dark-800 text-gray-400 hover:bg-dark-700'
            }`}
          >
            {t('all', language)}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => { setSelectedCategory(cat.slug); setPage(1); }}
              className={`px-4 py-2 rounded-full text-sm transition ${
                selectedCategory === cat.slug 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-dark-800 text-gray-400 hover:bg-dark-700'
              }`}
            >
              {language === 'en' ? cat.name_en : cat.name_zh}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg">{language === 'en' ? 'No articles found' : '暂无文章'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <Link 
                to={`/article/${article.slug}`} 
                key={article.id} 
                className="card group hover:border-primary-500/50 transition-all overflow-hidden"
              >
                {/* Featured Image */}
                <div className="aspect-video bg-dark-900 rounded-lg mb-4 overflow-hidden -mx-6 -mt-6">
                  {article.featured_image ? (
                    <img 
                      src={article.featured_image} 
                      alt={article.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                      <span className="text-gray-600 text-lg">{article.title}</span>
                    </div>
                  )}
                </div>

                {/* Meta */}
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(article.published_at).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    {article.view_count}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold mb-3 group-hover:text-primary-400 transition line-clamp-2">
                  {article.title}
                </h3>

                {/* Summary */}
                <p className="text-gray-400 text-sm line-clamp-3 mb-4">
                  {article.summary}
                </p>

                {/* Read More */}
                <span className="text-primary-500 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                  {t('readMore', language)}
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && articles.length > 0 && (
          <div className="flex justify-center mt-12 gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-dark-800 rounded-lg text-gray-400 hover:text-white disabled:opacity-50"
            >
              {language === 'en' ? 'Previous' : '上一页'}
            </button>
            <span className="px-4 py-2 text-gray-400">{page}</span>
            <button
              onClick={() => setPage(page + 1)}
              className="px-4 py-2 bg-dark-800 rounded-lg text-gray-400 hover:text-white"
            >
              {language === 'en' ? 'Next' : '下一页'}
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default Articles;
