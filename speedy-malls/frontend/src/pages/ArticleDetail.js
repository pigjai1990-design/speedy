import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import SEO from '../components/SEO';
import api from '../utils/api';
import { Calendar, Eye, ArrowLeft, Tag, Share2 } from 'lucide-react';

const ArticleDetail = () => {
  const { slug } = useParams();
  const { language } = useStore();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArticle();
  }, [slug, language]);

  const fetchArticle = async () => {
    setLoading(true);
    try {
      const [articleRes, relatedRes] = await Promise.all([
        api.get(`/articles/${slug}`, { params: { lang: language } }),
        api.get(`/articles/${slug}/related`, { params: { lang: language } })
      ]);
      setArticle(articleRes.data);
      setRelated(relatedRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-400 text-lg">{language === 'en' ? 'Article not found' : '文章不存在'}</p>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title={article.title}
        description={article.meta_description || article.summary}
        keywords={article.meta_keywords}
        image={article.featured_image}
        url={`/article/${slug}`}
        type="article"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link 
          to="/articles" 
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          {language === 'en' ? 'Back to Articles' : '返回资讯列表'}
        </Link>

        {/* Article Header */}
        <article>
          {/* Featured Image */}
          {article.featured_image && (
            <div className="aspect-video bg-dark-800 rounded-2xl overflow-hidden mb-8">
              <img 
                src={article.featured_image} 
                alt={article.title} 
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
            <span className="px-3 py-1 bg-primary-600/20 text-primary-400 rounded-full">
              {article.category}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {new Date(article.published_at).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {article.view_count} {language === 'en' ? 'views' : '浏览'}
            </span>
            {article.author && (
              <span>{language === 'en' ? 'By' : '作者'}: {article.author}</span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold mb-6">{article.title}</h1>

          {/* Summary */}
          {article.summary && (
            <div className="bg-dark-800/50 border-l-4 border-primary-500 p-4 mb-8 rounded-r-lg">
              <p className="text-gray-300 italic">{article.summary}</p>
            </div>
          )}

          {/* Content */}
          <div 
            className="prose prose-invert prose-lg max-w-none mb-8"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-8">
              <Tag className="w-4 h-4 text-gray-500" />
              {article.tags.map((tag, index) => (
                <span 
                  key={index} 
                  className="px-3 py-1 bg-dark-800 text-gray-400 text-sm rounded-full hover:bg-dark-700 transition"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Share */}
          <div className="flex items-center gap-4 pt-8 border-t border-gray-800">
            <span className="text-gray-500 text-sm">{language === 'en' ? 'Share:' : '分享:'}</span>
            <button className="p-2 bg-dark-800 rounded-lg hover:bg-dark-700 transition">
              <Share2 className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </article>

        {/* Related Articles */}
        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold mb-6">{t('relatedArticles', language)}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rel) => (
                <Link 
                  to={`/article/${rel.slug}`} 
                  key={rel.id}
                  className="card hover:border-primary-500/50 transition-all"
                >
                  <div className="aspect-video bg-dark-900 rounded-lg mb-3 overflow-hidden">
                    {rel.featured_image ? (
                      <img src={rel.featured_image} alt={rel.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-gray-600 text-sm">
                        {rel.title}
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm line-clamp-2 hover:text-primary-400 transition">
                    {rel.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ArticleDetail;
