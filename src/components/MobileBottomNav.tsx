import { Link, useLocation } from 'react-router-dom';
import { Home, Search, ShoppingCart, User, Package, Grid3X3 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState, useRef } from 'react';
import { triggerHaptic } from '../lib/haptics';
import { useLanguage } from '../contexts/LanguageContext';

export function MobileBottomNav() {
  const location = useLocation();
  const { totalItems } = useCart();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [badgeAnimating, setBadgeAnimating] = useState(false);
  const prevTotalItems = useRef(totalItems);

  useEffect(() => {
    if (totalItems > prevTotalItems.current) {
      setBadgeAnimating(true);
      triggerHaptic('light');
      const timer = setTimeout(() => setBadgeAnimating(false), 400);
      return () => clearTimeout(timer);
    }
    prevTotalItems.current = totalItems;
  }, [totalItems]);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const tabs = [
    { path: '/', icon: Home, label: t('nav.home') || 'Home', color: 'red' },
    { path: '/products', icon: Grid3X3, label: t('nav.products') || 'Shop', color: 'blue' },
    { path: '/search', icon: Search, label: t('nav.search') || 'Search', color: 'amber' },
    { path: '/cart', icon: ShoppingCart, label: t('nav.cart') || 'Cart', badge: totalItems, color: 'green' },
    user
      ? { path: '/account', icon: User, label: t('nav.account') || 'Account', color: 'gray' }
      : { path: '/login', icon: User, label: t('nav.login') || 'Login', color: 'gray' },
  ];

  const getColorClasses = (color: string, active: boolean) => {
    const colors: Record<string, { active: string; inactive: string; bg: string }> = {
      red: { active: 'text-red-600', inactive: 'text-gray-500', bg: 'bg-red-100' },
      blue: { active: 'text-blue-600', inactive: 'text-gray-500', bg: 'bg-blue-100' },
      amber: { active: 'text-amber-600', inactive: 'text-gray-500', bg: 'bg-amber-100' },
      green: { active: 'text-green-600', inactive: 'text-gray-500', bg: 'bg-green-100' },
      gray: { active: 'text-gray-700', inactive: 'text-gray-500', bg: 'bg-gray-100' },
    };
    return colors[color] || colors.gray;
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-gray-200/80 z-50 safe-area-bottom shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="flex justify-around items-center h-[68px] px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.path);
          const colorClasses = getColorClasses(tab.color, active);

          return (
            <Link
              key={tab.path}
              to={tab.path}
              onClick={() => triggerHaptic('light')}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-all duration-200 relative tap-highlight-transparent ${
                active ? colorClasses.active : colorClasses.inactive
              }`}
            >
              <div className={`relative p-2 rounded-xl transition-all duration-300 ${active ? colorClasses.bg : ''}`}>
                <Icon
                  className={`w-5 h-5 transition-all duration-300 ${active ? 'scale-110' : ''}`}
                  strokeWidth={active ? 2.5 : 2}
                />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`absolute -top-1 -right-1 bg-gradient-to-br from-red-500 to-red-600 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center shadow-lg border-2 border-white ${
                      badgeAnimating && tab.path === '/cart' ? 'animate-cart-badge' : ''
                    }`}
                  >
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] mt-0.5 transition-all duration-200 ${
                  active ? 'font-bold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
              {active && (
                <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-red-500 to-red-600 rounded-full shadow-sm"></div>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
