import { Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, ShoppingCart, User, Search } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import { SearchAutocomplete } from './SearchAutocomplete';

export function MobileNav() {
  const location = useLocation();
  const { totalItems } = useCart();
  const { user } = useAuth();
  const [showSearch, setShowSearch] = useState(false);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/products', icon: ShoppingBag, label: 'Products' },
    { path: '/search', icon: Search, label: 'Search', onClick: () => setShowSearch(true) },
    { path: '/cart', icon: ShoppingCart, label: 'Cart', badge: totalItems },
    { path: user ? '/account' : '/login', icon: User, label: user ? 'Account' : 'Login' },
  ];

  return (
    <>
      {showSearch && (
        <div className="fixed inset-0 bg-black/50 z-50 md:hidden animate-fade-in" onClick={() => setShowSearch(false)}>
          <div className="bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <SearchAutocomplete onClose={() => setShowSearch(false)} isMobile={true} />
          </div>
        </div>
      )}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 safe-area-bottom">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            if (item.onClick) {
              return (
                <button
                  key={item.path}
                  onClick={item.onClick}
                  className={`flex flex-col items-center justify-center flex-1 h-full transition-luxury tap-highlight-transparent ${
                    active ? 'text-red-600' : 'text-gray-600'
                  }`}
                >
                  <Icon className={`w-6 h-6 ${active ? 'scale-110' : ''}`} />
                  <span className="text-xs font-medium mt-1">{item.label}</span>
                </button>
              );
            }

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center flex-1 h-full relative transition-luxury tap-highlight-transparent ${
                  active ? 'text-red-600' : 'text-gray-600'
                }`}
              >
                <Icon className={`w-6 h-6 ${active ? 'scale-110' : ''}`} />
                <span className="text-xs font-medium mt-1">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute top-2 right-1/4 bg-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="h-16 md:hidden"></div>
    </>
  );
}
