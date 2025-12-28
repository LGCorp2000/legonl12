import { Mail, Phone, MapPin, Clock, Send, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';

export function Contact() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const { error: submitError } = await supabase
        .from('contact_submissions')
        .insert({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          status: 'pending',
        });

      if (submitError) throw submitError;

      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      console.error('Error submitting contact form:', err);
      setError('Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">{t('contact.title')}</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {t('contact.description')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-[#D01012] rounded-full mx-auto mb-4 flex items-center justify-center">
              <Phone className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">{t('contact.callUs')}</h3>
            <p className="text-gray-600 mb-2">{t('contact.mondayFriday')}: 09:00 - 18:00</p>
            <a href="tel:+31645351532" className="text-[#D01012] font-bold hover:underline">
              +31 645 35 15 32
            </a>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-[#0055BF] rounded-full mx-auto mb-4 flex items-center justify-center">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">{t('contact.emailUs')}</h3>
            <p className="text-gray-600 mb-2">{t('contact.responseTime')}</p>
            <a href="mailto:support@next-bricks.com" className="text-[#0055BF] font-bold hover:underline">
              support@next-bricks.com
            </a>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-[#FFD700] rounded-full mx-auto mb-4 flex items-center justify-center">
              <MapPin className="w-8 h-8 text-[#D01012]" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">{t('contact.visitUs')}</h3>
            <p className="text-gray-600">
              NextCorp C.V.<br />
              Brugstraat 11<br />
              7607XJ Almelo<br />
              {t('contact.netherlands')}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              KvK: 98521608
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-black text-gray-900 mb-6">{t('contact.sendMessage')}</h2>

            {submitted && (
              <div className="mb-6 bg-green-50 border-2 border-green-500 rounded-xl p-4">
                <p className="text-green-800 font-bold text-center">
                  {t('contact.thankYouMessage')}
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-bold text-gray-700 mb-2">
                  {t('contact.yourName')}
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D01012] focus:border-transparent"
                  placeholder={t('placeholders.name')}
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-bold text-gray-700 mb-2">
                  {t('contact.emailAddress')}
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D01012] focus:border-transparent"
                  placeholder={t('placeholders.email')}
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-bold text-gray-700 mb-2">
                  {t('contact.subject')}
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D01012] focus:border-transparent"
                >
                  <option value="">{t('contact.selectSubject')}</option>
                  <option value="order">{t('contact.orderInquiry')}</option>
                  <option value="product">{t('contact.productQuestion')}</option>
                  <option value="shipping">{t('contact.shippingDelivery')}</option>
                  <option value="returns">{t('contact.returnsRefunds')}</option>
                  <option value="other">{t('contact.other')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-bold text-gray-700 mb-2">
                  {t('contact.message')}
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D01012] focus:border-transparent resize-none"
                  placeholder={t('contact.messagePlaceholder')}
                />
              </div>

              {error && (
                <div className="bg-red-50 border-2 border-red-500 rounded-xl p-4">
                  <p className="text-red-800 font-bold text-center">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#D01012] text-white py-4 px-6 rounded-xl font-black hover:bg-[#B00010] transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 uppercase text-sm tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {t('contact.sending')}
                  </>
                ) : (
                  <>
                    {t('contact.send')}
                    <Send className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="space-y-8">
            <div className="bg-gradient-to-br from-[#D01012] to-[#B00010] rounded-2xl shadow-lg p-8 text-white">
              <div className="flex items-center gap-3 mb-4">
                <Clock className="w-8 h-8" />
                <h3 className="text-2xl font-black">{t('contact.businessHours')}</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between border-b border-white/20 pb-2">
                  <span className="font-bold">{t('contact.mondayFriday')}</span>
                  <span>09:00 - 18:00</span>
                </div>
                <div className="flex justify-between border-b border-white/20 pb-2">
                  <span className="font-bold">{t('contact.saturday')}</span>
                  <span>10:00 - 17:00</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold">{t('contact.sunday')}</span>
                  <span>{t('contact.closed')}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-2xl font-black text-gray-900 mb-4">{t('contact.faq')}</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-bold text-gray-900 mb-1">{t('contact.faqShipping')}</h4>
                  <p className="text-gray-600 text-sm">{t('contact.faqShippingAnswer')}</p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-1">{t('contact.faqReturns')}</h4>
                  <p className="text-gray-600 text-sm">{t('contact.faqReturnsAnswer')}</p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-1">{t('contact.faqInternational')}</h4>
                  <p className="text-gray-600 text-sm">{t('contact.faqInternationalAnswer')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
