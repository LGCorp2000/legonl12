import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Sparkles, TrendingUp, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Theme, Product } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface ThemeWithProducts extends Theme {
  products?: Product[];
  productCount?: number;
}

const THEME_IMAGES: Record<string, string> = {
  'Star Wars': '/legosw.jpg',
  'Architecture': '/legarch.png',
  'Minecraft': '/legomc.png',
};

const THEME_COLORS: Record<string, string> = {
  'Star Wars': 'from-gray-900 to-gray-800',
  'Architecture': 'from-slate-700 to-slate-600',
  'Minecraft': 'from-green-700 to-green-600',
  'Technic': 'from-orange-600 to-orange-500',
  'City': 'from-blue-600 to-blue-500',
  'Creator': 'from-yellow-500 to-amber-500',
  'Harry Potter': 'from-amber-800 to-amber-700',
  'Marvel': 'from-red-700 to-red-600',
  'DC': 'from-blue-800 to-blue-700',
  'Friends': 'from-pink-500 to-pink-400',
  'Ninjago': 'from-red-600 to-orange-500',
  'Ideas': 'from-teal-600 to-teal-500',
};

export function MegaMenu() {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [themes, setThemes] = useState<ThemeWithProducts[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const loadData = useCallback(async () => {
    if (hasLoaded || loading) return;

    setLoading(true);
    try {
      const [themesResponse, featuredResponse] = await Promise.all([
        supabase.from('themes').select('*').order('name'),
        supabase.from('products').select('*').eq('is_featured', true).limit(4)
      ]);

      if (themesResponse.data) {
        const { data: counts } = await supabase.rpc('count_products_by_theme');
        const themesWithCounts = themesResponse.data.map(theme => ({
          ...theme,
          productCount: counts?.find((c: any) => c.theme_id === theme.id)?.count || 0
        })).filter(t => t.productCount > 0);
        setThemes(themesWithCounts);
      }

      if (featuredResponse.data) {
        setFeaturedProducts(featuredResponse.data);
      }

      setHasLoaded(true);
    } catch (error) {
      console.error('Failed to load mega menu data:', error);
    } finally {
      setLoading(false);
    }
  }, [hasLoaded, loading]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsOpen(true);
    loadData();
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  const getThemeColor = (themeName: string) => {
    return THEME_COLORS[themeName] || 'from-red-600 to-red-500';
  };

  const popularThemes = themes.slice(0, 8);
  const otherThemes = themes.slice(8);

  return (
    <div
      ref={menuRef}
      className="relative hidden md:block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        className="relative flex items-center gap-1.5 text-gray-700 hover:text-red-600 transition-luxury font-medium group py-2"
        onClick={() => {
          setIsOpen(!isOpen);
          loadData();
        }}
      >
        <span>{t('nav.themes') || 'Themes'}</span>
        <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-red-600 to-red-500 transition-luxury group-hover:w-full"></span>
      </button>

      <div
        className={`absolute top-full left-1/2 -translate-x-1/2 w-[800px] bg-white rounded-2xl luxury-shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 origin-top ${
          isOpen ? 'opacity-100 scale-100 translate-y-2' : 'opacity-0 scale-95 translate-y-0 pointer-events-none'
        }`}
      >
        <div className="p-6">
          {loading && !hasLoaded ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-8">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-red-700 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900">{t('megaMenu.popularThemes') || 'Popular Themes'}</h3>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {popularThemes.map((theme) => (
                    <Link
                      key={theme.id}
                      to={`/products?themes=${theme.id}`}
                      onClick={() => setIsOpen(false)}
                      className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-150 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                    >
                      <div className="aspect-square relative overflow-hidden rounded-t-xl">
                        {THEME_IMAGES[theme.name] ? (
                          <img
                            src={THEME_IMAGES[theme.name]}
                            alt={theme.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className={`w-full h-full bg-gradient-to-br ${getThemeColor(theme.name)} flex items-center justify-center`}>
                            <span className="text-white text-2xl font-black opacity-50">{theme.name.charAt(0)}</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                      </div>
                      <div className="p-2.5">
                        <h4 className="font-semibold text-gray-900 text-sm truncate group-hover:text-red-600 transition-colors">
                          {theme.name}
                        </h4>
                        <p className="text-xs text-gray-500">{theme.productCount} sets</p>
                      </div>
                    </Link>
                  ))}
                </div>

                {otherThemes.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <h4 className="text-sm font-medium text-gray-500 mb-2">{t('megaMenu.moreThemes') || 'More Themes'}</h4>
                    <div className="flex flex-wrap gap-2">
                      {otherThemes.map((theme) => (
                        <Link
                          key={theme.id}
                          to={`/products?themes=${theme.id}`}
                          onClick={() => setIsOpen(false)}
                          className="px-3 py-1.5 bg-gray-100 hover:bg-red-50 hover:text-red-600 rounded-full text-sm font-medium text-gray-700 transition-all hover:scale-105"
                        >
                          {theme.name}
                          <span className="text-gray-400 ml-1">({theme.productCount})</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="col-span-4 border-l border-gray-100 pl-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900">{t('megaMenu.trending') || 'Trending Now'}</h3>
                </div>

                <div className="space-y-3">
                  {featuredProducts.slice(0, 3).map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-all group"
                    >
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        <img
                          src={product.images[0] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg'}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 text-sm truncate group-hover:text-red-600 transition-colors">
                          {product.name}
                        </h4>
                        <p className="text-red-600 font-bold text-sm">EUR{product.price.toFixed(2)}</p>
                      </div>
                    </Link>
                  ))}
                </div>

                <Link
                  to="/products"
                  onClick={() => setIsOpen(false)}
                  className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:scale-105 transition-all"
                >
                  <Star className="w-4 h-4" />
                  {t('megaMenu.viewAll') || 'View All Products'}
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-3 flex items-center justify-between border-t border-gray-100">
          <p className="text-sm text-gray-600">
            <span className="font-semibold text-gray-900">{themes.reduce((sum, t) => sum + (t.productCount || 0), 0)}+</span> {t('megaMenu.setsAvailable') || 'LEGO sets available'}
          </p>
          <div className="flex items-center gap-4">
            <Link
              to="/products?sort=newest"
              onClick={() => setIsOpen(false)}
              className="text-sm font-medium text-gray-600 hover:text-red-600 transition-colors"
            >
              {t('megaMenu.newArrivals') || 'New Arrivals'}
            </Link>
            <Link
              to="/products?featured=true"
              onClick={() => setIsOpen(false)}
              className="text-sm font-medium text-gray-600 hover:text-red-600 transition-colors"
            >
              {t('megaMenu.bestSellers') || 'Best Sellers'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
