import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Send, Truck, Shield, Clock, CreditCard, ChevronRight, Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';

const POPULAR_THEMES = [
  { name: 'Star Wars', id: '17ce60b2-1b7d-4b31-be0e-3fbaeee57bb9' },
  { name: 'Architecture', id: '340b97c6-9040-4eb9-a1e3-56938257b7e6' },
  { name: 'Minecraft', id: '0eece039-7e7a-43f1-b374-ab7d03f3ee60' },
  { name: 'Technic', id: '97a7a8f5-4fed-461a-8550-839b02eac280' },
  { name: 'City', id: 'ac809770-e518-4f4c-872e-a6cb07e9c72f' },
  { name: 'Creator', id: 'c3957184-65bb-4187-b46c-09f37d6588e9' },
];

export function Footer() {
  const { t, language, setLanguage } = useLanguage();
  const { success } = useToast();
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      success('Please enter a valid email address');
      return;
    }

    setIsSubscribing(true);

    try {
      const { error } = await supabase
        .from('newsletter_subscriptions')
        .insert([
          {
            email: email.toLowerCase().trim(),
            user_agent: navigator.userAgent,
          }
        ]);

      if (error) {
        if (error.code === '23505') {
          success('You are already subscribed!');
        } else {
          throw error;
        }
      } else {
        success('Successfully subscribed to our newsletter!');
      }

      setEmail('');
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      success('Failed to subscribe. Please try again.');
    } finally {
      setIsSubscribing(false);
    }
  };

  const trustBadges = [
    { icon: Truck, label: t('footer.freeShipping') || 'Free Shipping €50+' },
    { icon: Shield, label: t('footer.securePayment') || 'Secure Payment' },
    { icon: Clock, label: t('footer.fastDelivery') || '2-5 Day Delivery' },
    { icon: CreditCard, label: t('footer.easyReturns') || 'Didn\'t unbox? Return possible!' },
  ];

  return (
    <>
      <div className="relative mt-20">
        <svg
          className="absolute bottom-0 left-0 w-full h-24 md:h-32"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0,60 C180,120 360,0 540,60 C720,120 900,0 1080,60 C1260,120 1440,60 1440,60 L1440,120 L0,120 Z"
            fill="#111827"
            className="transition-all duration-700"
          />
          <path
            d="M0,80 C240,40 480,100 720,80 C960,60 1200,100 1440,80 L1440,120 L0,120 Z"
            fill="#0f172a"
            opacity="0.5"
            className="transition-all duration-700"
          />
        </svg>
        <div className="h-24 md:h-32"></div>
      </div>

      <footer className="bg-gradient-to-b from-gray-900 via-[#0f172a] to-gray-950 text-gray-300 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)`,
          backgroundSize: '32px 32px'
        }}></div>

        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/3 left-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl"></div>

        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 via-transparent to-red-600/10"></div>
          <div className="bg-gradient-to-r from-red-600 via-red-700 to-red-600 py-10 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSI0IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiLz48L3N2Zz4=')] opacity-50"></div>
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black/20 to-transparent"></div>
            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black/20 to-transparent"></div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                <div className="text-center lg:text-left">
                  <h3 className="hero-text text-2xl md:text-3xl text-white mb-2">
                    {t('footer.newsletterTitle') || 'Join the NextBricks Family!'}
                  </h3>
                  <p className="text-red-100 text-sm md:text-base max-w-md">
                    {t('footer.newsletterSubtitle') || 'Get exclusive deals, new arrivals & building tips delivered to your inbox.'}
                  </p>
                </div>
                <form onSubmit={handleNewsletterSubmit} className="flex w-full lg:w-auto max-w-md">
                  <div className="relative flex-1">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('footer.emailPlaceholder') || 'Enter your email'}
                      className="w-full pl-12 pr-4 py-4 rounded-l-xl bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubscribing}
                    className="px-8 py-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-r-xl transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg hover:shadow-xl"
                  >
                    {isSubscribing ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <span className="hidden sm:inline">{t('footer.subscribe') || 'Subscribe'}</span>
                        <Send className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 bg-white/[0.02] backdrop-blur-sm"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {trustBadges.map((badge, i) => (
                <div
                  key={i}
                  className="group flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.06] hover:border-white/[0.1] transition-all duration-300"
                >
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-red-500/20 to-red-600/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <badge.icon className="w-7 h-7 text-red-500" />
                  </div>
                  <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
            <div className="lg:col-span-4">
              <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05] backdrop-blur-sm">
                <div className="mb-6">
                  <img
                    src="/footerlogo.png"
                    alt="NextBricks"
                    className="h-14 w-auto"
                  />
                </div>
                <p className="text-sm text-gray-400 leading-relaxed mb-6">
                  {t('footer.aboutText') || 'Your trusted destination for LEGO sets in Europe. We offer the best prices and fastest delivery on thousands of sets.'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h4 className="hero-text text-white mb-6 text-lg flex items-center gap-2">
                <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-red-500 to-red-600"></span>
                {t('footer.popularThemes') || 'Popular Themes'}
              </h4>
              <ul className="space-y-3">
                {POPULAR_THEMES.map((theme) => (
                  <li key={theme.id}>
                    <Link
                      to={`/products?themes=${theme.id}`}
                      className="text-gray-400 hover:text-white transition-all flex items-center group text-sm py-1"
                    >
                      <ChevronRight className="w-4 h-4 mr-1 opacity-0 -ml-5 group-hover:opacity-100 group-hover:ml-0 transition-all text-red-500" />
                      {theme.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h4 className="hero-text text-white mb-6 text-lg flex items-center gap-2">
                <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-blue-500 to-blue-600"></span>
                {t('footer.quickLinks') || 'Quick Links'}
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link to="/products" className="text-gray-400 hover:text-white transition-all flex items-center group text-sm py-1">
                    <ChevronRight className="w-4 h-4 mr-1 opacity-0 -ml-5 group-hover:opacity-100 group-hover:ml-0 transition-all text-blue-500" />
                    {t('nav.products') || 'All Products'}
                  </Link>
                </li>
                <li>
                  <Link to="/account" className="text-gray-400 hover:text-white transition-all flex items-center group text-sm py-1">
                    <ChevronRight className="w-4 h-4 mr-1 opacity-0 -ml-5 group-hover:opacity-100 group-hover:ml-0 transition-all text-blue-500" />
                    {t('nav.account') || 'My Account'}
                  </Link>
                </li>
                <li>
                  <Link to="/account/orders" className="text-gray-400 hover:text-white transition-all flex items-center group text-sm py-1">
                    <ChevronRight className="w-4 h-4 mr-1 opacity-0 -ml-5 group-hover:opacity-100 group-hover:ml-0 transition-all text-blue-500" />
                    {t('nav.orders') || 'Track Order'}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-4">
              <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05] backdrop-blur-sm">
                <h4 className="hero-text text-white mb-6 text-lg flex items-center gap-2">
                  <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-green-500 to-green-600"></span>
                  {t('nav.contact') || 'Contact Us'}
                </h4>
                <ul className="space-y-4">
                  <li className="flex items-start text-sm text-gray-400 group">
                    <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center mr-3 flex-shrink-0 group-hover:bg-red-500/20 transition-colors">
                      <MapPin className="w-5 h-5 text-red-500" />
                    </div>
                    <span className="pt-2">NextCorp C.V.<br />Brugstraat 11<br />7607XJ Almelo<br />{t('contact.netherlands') || 'Netherlands'}</span>
                  </li>
                  <li className="flex items-center text-sm text-gray-400 group">
                    <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center mr-3 flex-shrink-0 group-hover:bg-red-500/20 transition-colors">
                      <Phone className="w-5 h-5 text-red-500" />
                    </div>
                    <a href="tel:+31645351532" className="hover:text-white transition-luxury">+31 645 35 15 32</a>
                  </li>
                  <li className="flex items-center text-sm text-gray-400 group">
                    <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center mr-3 flex-shrink-0 group-hover:bg-red-500/20 transition-colors">
                      <Mail className="w-5 h-5 text-red-500" />
                    </div>
                    <a href="mailto:support@next-bricks.com" className="hover:text-white transition-luxury">support@next-bricks.com</a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.05]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex flex-wrap items-center gap-4 text-sm order-2 lg:order-1">
                <Link to="/privacy" className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">{t('footer.privacy') || 'Privacy'}</Link>
                <Link to="/terms" className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">{t('footer.terms') || 'Terms'}</Link>
                <Link to="/return-policy" className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">{t('footer.returns') || 'Returns'}</Link>
                <Link to="/shipping" className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">{t('footer.shipping') || 'Shipping'}</Link>
{/* Hidden for now <Link to="/reviews" className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">{t('nav.reviews') || 'Reviews'}</Link> */}
                <Link to="/contact" className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">{t('footer.contact') || 'Contact'}</Link>
              </div>

              <div className="flex items-center gap-4 order-1 lg:order-2">
                <div className="relative group">
                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.08] transition-all relative z-10">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-300">{language === 'en' ? 'English' : 'Nederlands'}</span>
                  </button>
                  <div className="absolute bottom-full left-0 mb-1 w-40 bg-gray-800 rounded-lg shadow-xl border border-white/[0.1] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <button
                      onClick={() => setLanguage('en')}
                      className={`w-full px-4 py-3 text-left text-sm hover:bg-white/[0.05] transition-colors rounded-t-lg flex items-center gap-2 ${
                        language === 'en' ? 'text-red-400 font-medium' : 'text-gray-300'
                      }`}
                    >
                      <span className="text-lg">🇬🇧</span> English
                    </button>
                    <button
                      onClick={() => setLanguage('nl')}
                      className={`w-full px-4 py-3 text-left text-sm hover:bg-white/[0.05] transition-colors rounded-b-lg flex items-center gap-2 ${
                        language === 'nl' ? 'text-red-400 font-medium' : 'text-gray-300'
                      }`}
                    >
                      <span className="text-lg">🇳🇱</span> Nederlands
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.03] bg-black/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-xs text-gray-500 text-center md:text-left">
                {new Date().getFullYear()} Next-Bricks.com - NextCorp C.V. | KvK: 98521608
              </p>
              <p className="text-xs text-gray-600 text-center md:text-right">
                LEGO is a trademark of the LEGO Group. Next-Bricks.com is not affiliated with the LEGO Group.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
