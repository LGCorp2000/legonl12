import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Package } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { SearchAutocomplete } from './SearchAutocomplete';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MiniCart } from './MiniCart';

export function Header() {
  const { user, isAdmin, signOut } = useAuth();
  const { totalItems } = useCart();
  const { t } = useLanguage();
  const [showMiniCart, setShowMiniCart] = useState(false);
  const miniCartTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleCartMouseEnter = () => {
    if (miniCartTimeoutRef.current) {
      clearTimeout(miniCartTimeoutRef.current);
    }
    setShowMiniCart(true);
  };

  const handleCartMouseLeave = () => {
    miniCartTimeoutRef.current = setTimeout(() => {
      setShowMiniCart(false);
    }, 150);
  };

  return (
    <>
      <div className="bg-gradient-to-r from-[#D01012] via-[#0055BF] to-[#FFD700] text-white text-center py-2.5 text-sm font-semibold tracking-wide animate-gradient-x">
        {t('header.announcement')}
      </div>
      <header className="bg-white/95 backdrop-blur-md shadow-luxury-lg sticky top-0 z-50 transition-luxury border-b border-gray-100 transform-gpu">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center group">
            <img
              src="/newlogo.png"
              alt="NextBricks"
              className="h-[126px] w-auto transition-luxury group-hover:scale-105"
            />
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className="relative text-gray-700 hover:text-red-600 transition-luxury font-medium group py-2">
              {t('nav.home')}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-red-600 to-red-500 transition-luxury group-hover:w-full"></span>
            </Link>
            <Link to="/products" className="relative text-gray-700 hover:text-red-600 transition-luxury font-medium group py-2">
              {t('nav.products')}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-red-600 to-red-500 transition-luxury group-hover:w-full"></span>
            </Link>
            <Link to="/shipping" className="relative text-gray-700 hover:text-red-600 transition-luxury font-medium group py-2">
              {t('nav.shipping')}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-red-600 to-red-500 transition-luxury group-hover:w-full"></span>
            </Link>
            <Link to="/reviews" className="relative text-gray-700 hover:text-red-600 transition-luxury font-medium group py-2">
              {t('nav.reviews')}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-red-600 to-red-500 transition-luxury group-hover:w-full"></span>
            </Link>
            <Link to="/contact" className="relative text-gray-700 hover:text-red-600 transition-luxury font-medium group py-2">
              {t('nav.contact')}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-red-600 to-red-500 transition-luxury group-hover:w-full"></span>
            </Link>
            {isAdmin && (
              <Link to="/admin" className="text-blue-600 hover:text-blue-700 transition-luxury font-medium">
                Admin
              </Link>
            )}
          </nav>

          <div className="flex items-center space-x-4">
            <div className="hidden md:block w-80">
              <SearchAutocomplete />
            </div>

            <LanguageSwitcher />

            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/account/orders" className="text-gray-700 hover:text-red-600 transition-luxury hover:scale-110" title={t('nav.orders')}>
                  <Package className="w-6 h-6" />
                </Link>
                <Link to="/account" className="text-gray-700 hover:text-red-600 transition-luxury hover:scale-110" title={t('nav.account')}>
                  <User className="w-6 h-6" />
                </Link>
                <button onClick={() => signOut()} className="text-gray-700 hover:text-red-600 transition-luxury hover:scale-110" title={t('nav.logout')}>
                  <LogOut className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="flex items-center space-x-1 text-gray-700 hover:text-red-600 transition-luxury">
                <User className="w-6 h-6" />
                <span className="hidden sm:inline font-medium">{t('nav.login')}</span>
              </Link>
            )}

            <div
              className="relative hidden md:block"
              onMouseEnter={handleCartMouseEnter}
              onMouseLeave={handleCartMouseLeave}
            >
              <Link to="/cart" className="relative group flex items-center" title={t('nav.cart')}>
                <ShoppingCart className="w-6 h-6 text-gray-700 group-hover:text-red-600 transition-luxury group-hover:scale-110" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-gradient-to-br from-red-600 to-red-700 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center luxury-shadow animate-glow">
                    {totalItems}
                  </span>
                )}
              </Link>
              <MiniCart isOpen={showMiniCart} onClose={() => setShowMiniCart(false)} />
            </div>

            <Link to="/cart" className="relative group md:hidden" title={t('nav.cart')}>
              <ShoppingCart className="w-6 h-6 text-gray-700 group-hover:text-red-600 transition-luxury group-hover:scale-110" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-gradient-to-br from-red-600 to-red-700 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center luxury-shadow animate-glow">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </header>
    </>
  );
}
