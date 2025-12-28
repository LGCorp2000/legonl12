import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Sparkles, Plus, Check } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { useLanguage } from '../contexts/LanguageContext';
import { LazyImage } from './LazyImage';
import { supabase } from '../lib/supabase';
import { getTranslatedProductName } from '../lib/productTranslation';

interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

const themeCache = new Map<string, string>();

export function ProductCard({ product, onClick }: ProductCardProps) {
  const { addToCart } = useCart();
  const { success } = useToast();
  const { language, t } = useLanguage();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [themeName, setThemeName] = useState<string>('');
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLAnchorElement>(null);

  const displayName = getTranslatedProductName(product, language);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '100px' }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible || !product.theme_id) return;

    const loadTheme = async () => {
      if (themeCache.has(product.theme_id)) {
        setThemeName(themeCache.get(product.theme_id)!);
        return;
      }

      const { data } = await supabase
        .from('themes')
        .select('name')
        .eq('id', product.theme_id)
        .maybeSingle();

      if (data) {
        themeCache.set(product.theme_id, data.name);
        setThemeName(data.name);
      }
    };

    loadTheme();
  }, [product.theme_id, isVisible]);

  const isOutOfStock = !product.stock_quantity || product.stock_quantity <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;
    addToCart({
      id: product.id,
      sku: product.sku,
      name: displayName,
      price: product.price,
      image: product.images[0] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg',
    });
    setAddedToCart(true);
    success(`${displayName} ${t('products.addToCart').toLowerCase()}!`);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    const newState = !isWishlisted;
    setIsWishlisted(newState);
    if (newState) {
      success(`${product.name} ${t('wishlist.added')}`);
    } else {
      success(t('wishlist.removed'));
    }
  };

  return (
    <Link
      ref={cardRef}
      to={`/product/${product.id}`}
      onClick={onClick}
      className="product-card bg-white rounded-xl luxury-shadow hover:luxury-shadow-lg transition-all duration-300 overflow-hidden group"
    >
      <div className="relative aspect-square bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
        <button
          onClick={handleWishlist}
          className={`absolute top-2 right-2 sm:top-3 sm:right-3 z-10 p-1.5 sm:p-2 rounded-full transition-all duration-200 ${isWishlisted ? 'bg-red-600 text-white scale-110' : 'bg-white/90 text-gray-600 hover:scale-110'} backdrop-blur-sm luxury-shadow`}
          title={t('tooltips.addToWishlist')}
        >
          <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
        <LazyImage
          src={product.images[0] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg'}
          alt={displayName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          width={400}
          height={400}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>
      <div className="p-3 md:p-5">
        {product.discount_percentage && product.discount_percentage > 0 && (
          <div className="flex justify-center mb-2 md:mb-3">
            <div className="relative inline-flex items-center gap-1 md:gap-2 bg-gradient-to-br from-amber-50 via-yellow-50 to-amber-50 px-2 md:px-4 py-1 md:py-1.5 rounded-full shadow-sm border border-amber-200/80 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-100/50 to-transparent animate-shimmer"></div>
              <Sparkles className="relative w-3 h-3 md:w-3.5 md:h-3.5 text-amber-400" />
              <span className="relative text-xs md:text-sm font-bold text-amber-700 tracking-wide">-{product.discount_percentage}%</span>
              <Sparkles className="relative w-3 h-3 md:w-3.5 md:h-3.5 text-amber-400" />
            </div>
          </div>
        )}
        {themeName && (
          <div className="mb-2 md:mb-3">
            <span className="bg-gradient-to-r from-[#D01012] to-[#B00010] text-white px-2 py-0.5 rounded text-[10px] md:text-xs font-bold uppercase tracking-wider">
              {themeName}
            </span>
          </div>
        )}
        <h3 className="font-bold text-gray-900 mb-1 md:mb-2 line-clamp-2 group-hover:text-red-600 transition-colors duration-200 text-sm md:text-lg leading-tight">
          {displayName}
        </h3>
        {product.piece_count > 0 && (
          <div className="hidden md:flex items-center gap-1.5 text-sm text-gray-500 mb-3 font-medium">
            <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-400">
              <rect x="2" y="8" width="20" height="14" rx="1" fill="currentColor" opacity="0.3" />
              <rect x="2" y="8" width="20" height="4" rx="1" fill="currentColor" opacity="0.5" />
              <circle cx="8" cy="5" r="3" fill="currentColor" />
              <circle cx="16" cy="5" r="3" fill="currentColor" />
            </svg>
            <span>{product.piece_count} {t('products.pieces')}</span>
          </div>
        )}
        {isOutOfStock && (
          <div className="mb-2">
            <span className="inline-block bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-semibold uppercase tracking-wide">
              {t('products.outOfStock') || 'Out of Stock'}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between mt-2 md:mt-0">
          <div>
            {product.discount_percentage && product.discount_percentage > 0 && product.original_price ? (
              <div className="flex flex-col md:flex-row md:items-baseline md:gap-2">
                <p className="text-base md:text-xl font-bold text-red-600">{'\u20AC'}{product.price.toFixed(2)}</p>
                <p className="text-xs md:text-base text-gray-400 line-through">{'\u20AC'}{product.original_price.toFixed(2)}</p>
              </div>
            ) : (
              <p className="text-base md:text-xl font-bold text-red-600">{'\u20AC'}{product.price.toFixed(2)}</p>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`hover-optimize button-ripple ${
              isOutOfStock
                ? 'bg-gray-300 cursor-not-allowed opacity-50'
                : addedToCart
                  ? 'bg-green-600'
                  : 'bg-gradient-to-r from-red-600 to-red-700'
            } text-white p-2.5 md:p-2.5 rounded-xl luxury-shadow transition-all duration-200 ${
              !isOutOfStock && 'hover:scale-110 hover:luxury-shadow-colored active:scale-95'
            } group/btn`}
            title={isOutOfStock ? (t('products.outOfStock') || 'Out of Stock') : t('tooltips.addToCart')}
          >
            {addedToCart ? (
              <Check className="w-5 h-5 animate-bounce" strokeWidth={3} />
            ) : (
              <>
                <Plus className="w-5 h-5 md:hidden" strokeWidth={2.5} />
                <ShoppingCart className="w-5 h-5 hidden md:block group-hover/btn:scale-110 transition-transform duration-200" />
              </>
            )}
          </button>
        </div>
      </div>
    </Link>
  );
}
