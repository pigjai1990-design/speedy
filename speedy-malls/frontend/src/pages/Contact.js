import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/api';
import SEO from '../components/SEO';
import api from '../utils/api';
import { Mail, MessageCircle, Phone, Send, CheckCircle } from 'lucide-react';

const Contact = () => {
  const { language, user } = useStore();
  const [formData, setFormData] = useState({
    name: user?.username || '',
    email: user?.email || '',
    telegram: user?.telegram || '',
    whatsapp: user?.whatsapp || '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/contact', {
        ...formData,
        user_id: user?.id,
      });
      setSent(true);
      setFormData({ name: '', email: '', telegram: '', whatsapp: '', subject: '', message: '' });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO 
        title={t('contact', language)}
        description={language === 'en' ? 'Contact SPEEDY-MALLS customer support via Telegram, WhatsApp or email.' : '通过Telegram、WhatsApp或邮件联系SPEEDY-MALLS客服。'}
        url="/contact"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-4">{t('contact', language)}</h1>
          <p className="text-gray-400">
            {language === 'en' ? 'We are here to help. Reach out to us through any channel below.' : '我们随时为您提供帮助。通过以下任何渠道联系我们。'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="card text-center">
            <MessageCircle className="w-10 h-10 text-primary-500 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Telegram</h3>
            <p className="text-gray-400 text-sm">@speedymall</p>
          </div>
          <div className="card text-center">
            <Phone className="w-10 h-10 text-green-500 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">WhatsApp</h3>
            <p className="text-gray-400 text-sm">+852 0000 0000</p>
          </div>
          <div className="card text-center">
            <Mail className="w-10 h-10 text-red-500 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Email</h3>
            <p className="text-gray-400 text-sm">support@speedy-mallss.com</p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="card max-w-2xl mx-auto">
          <h2 className="text-xl font-bold mb-6">{language === 'en' ? 'Send us a message' : '发送消息'}</h2>

          {sent ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">{language === 'en' ? 'Message Sent!' : '消息已发送!'}</h3>
              <p className="text-gray-400">{language === 'en' ? 'We will get back to you soon.' : '我们会尽快回复您。'}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('name', language)}</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('email', language)}</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('telegram', language)}</label>
                  <input
                    type="text"
                    value={formData.telegram}
                    onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
                    className="input-field"
                    placeholder="@username"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('whatsapp', language)}</label>
                  <input
                    type="text"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    className="input-field"
                    placeholder="+852 0000 0000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('subject', language)}</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">{t('message', language)}</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="input-field min-h-[120px]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    {t('send', language)}
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default Contact;
