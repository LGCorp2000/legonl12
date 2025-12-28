import { ShoppingCart, Search, Package, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

interface EmptyStateProps {
  type: 'cart' | 'search' | 'orders' | 'wishlist';
  title?: string;
  message?: string;
}

export function EmptyState({ type, title, message }: EmptyStateProps) {
  const { t } = useLanguage();

  const configs = {
    cart: {
      icon: ShoppingCart,
      defaultTitle: t('emptyState.cart.title'),
      defaultMessage: t('emptyState.cart.description'),
      actionText: t('emptyState.cart.action'),
      actionLink: '/products',
      iconColor: 'text-red-500',
      bgGradient: 'from-red-50 to-orange-50',
    },
    search: {
      icon: Search,
      defaultTitle: t('emptyState.search.title'),
      defaultMessage: t('emptyState.search.description'),
      actionText: t('emptyState.search.action'),
      actionLink: '/products',
      iconColor: 'text-blue-500',
      bgGradient: 'from-blue-50 to-cyan-50',
    },
    orders: {
      icon: Package,
      defaultTitle: t('emptyState.orders.title'),
      defaultMessage: t('emptyState.orders.description'),
      actionText: t('emptyState.orders.action'),
      actionLink: '/products',
      iconColor: 'text-green-500',
      bgGradient: 'from-green-50 to-emerald-50',
    },
    wishlist: {
      icon: Heart,
      defaultTitle: t('emptyState.wishlist.title'),
      defaultMessage: t('emptyState.wishlist.description'),
      actionText: t('emptyState.wishlist.action'),
      actionLink: '/products',
      iconColor: 'text-pink-500',
      bgGradient: 'from-pink-50 to-rose-50',
    },
  };

  const config = configs[type];
  const Icon = config.icon;

  return (
    <div className={`bg-gradient-to-br ${config.bgGradient} rounded-2xl luxury-shadow p-12 md:p-16 text-center animate-fade-in`}>
      <div className="max-w-md mx-auto">
        <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full bg-white luxury-shadow-lg mb-6 ${config.iconColor} animate-scale-in`}>
          <Icon className="w-12 h-12" strokeWidth={1.5} />
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-4 text-premium">
          {title || config.defaultTitle}
        </h2>

        <p className="text-gray-600 leading-relaxed mb-8 text-lg prose-enhanced">
          {message || config.defaultMessage}
        </p>

        <Link
          to={config.actionLink}
          className="button-ripple inline-flex items-center px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 text-white font-bold rounded-xl luxury-shadow-colored hover:luxury-shadow-xl hover:scale-105 transition-all duration-300"
        >
          {config.actionText}
        </Link>

        <div className="mt-8 flex justify-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></div>
          <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    </div>
  );
}
