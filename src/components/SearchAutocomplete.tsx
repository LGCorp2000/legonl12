import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search as SearchIcon, Clock, TrendingUp, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product } from '../types';
import { expandSearchQuery } from '../lib/fuzzySearch';
import { useLanguage } from '../contexts/LanguageContext';

interface SearchAutocompleteProps {
  onClose?: () => void;
  isMobile?: boolean;
}

export function SearchAutocomplete({ onClose, isMobile = false }: SearchAutocompleteProps) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [popularSearches] = useState(['Star Wars', 'Architecture', 'Harry Potter', 'Technic', 'City']);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const searchCacheRef = useRef<Map<string, Product[]>>(new Map());
  const debounceTimerRef = useRef<number>();

  useEffect(() => {
    const stored = localStorage.getItem('recentSearches');
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading recent searches:', e);
      }
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (query.length > 1) {
      setLoading(true);
      debounceTimerRef.current = window.setTimeout(() => {
        searchProducts(query);
      }, 500);
    } else {
      setResults([]);
      setLoading(false);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query]);

  const searchProducts = async (searchQuery: string) => {
    const cacheKey = searchQuery.toLowerCase().trim();

    if (searchCacheRef.current.has(cacheKey)) {
      setResults(searchCacheRef.current.get(cacheKey) || []);
      setLoading(false);
      return;
    }

    setLoading(true);

    const expandedQueries = expandSearchQuery(searchQuery);

    const orConditions = expandedQueries.map(q =>
      `name.ilike.%${q}%,description.ilike.%${q}%,sku.ilike.%${q}%`
    ).join(',');

    const { data } = await supabase
      .from('products')
      .select('*')
      .or(orConditions)
      .limit(6);

    const results = data || [];
    searchCacheRef.current.set(cacheKey, results);

    if (searchCacheRef.current.size > 50) {
      const firstKey = searchCacheRef.current.keys().next().value;
      searchCacheRef.current.delete(firstKey);
    }

    setResults(results);
    setLoading(false);
  };

  const saveRecentSearch = (searchTerm: string) => {
    const updated = [searchTerm, ...recentSearches.filter(s => s !== searchTerm)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      saveRecentSearch(query.trim());
      navigate(`/search?q=${encodeURIComponent(query)}`);
      setQuery('');
      setIsOpen(false);
      onClose?.();
    }
  };

  const handleRecentSearchClick = (search: string) => {
    setQuery(search);
    navigate(`/search?q=${encodeURIComponent(search)}`);
    setIsOpen(false);
    onClose?.();
  };

  const removeRecentSearch = (search: string) => {
    const updated = recentSearches.filter(s => s !== search);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  return (
    <div ref={searchRef} className={`relative ${isMobile ? 'w-full' : 'w-full max-w-2xl'}`}>
      <form onSubmit={handleSearch}>
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder={t('placeholders.searchLego')}
            className={`w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-luxury bg-white ${
              isMobile ? 'text-base' : 'text-sm'
            }`}
          />
          <SearchIcon className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
        </div>
      </form>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl luxury-shadow-lg border border-gray-100 max-h-96 overflow-y-auto z-50 animate-fade-in">
          {query.length > 1 ? (
            <>
              {loading ? (
                <div className="p-4 text-center text-gray-500">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600 mx-auto"></div>
                </div>
              ) : results.length > 0 ? (
                <div>
                  <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                    {t('nav.products')}
                  </div>
                  {results.map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      onClick={() => {
                        saveRecentSearch(query);
                        setIsOpen(false);
                        onClose?.();
                      }}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 transition-luxury border-b border-gray-50 last:border-0"
                    >
                      <img
                        src={product.images[0] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg'}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded-lg bg-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate text-sm">{product.name}</p>
                        <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-red-600">{'\u20AC'}{product.price.toFixed(2)}</p>
                        {product.stock_quantity > 0 ? (
                          <p className="text-xs text-green-600">{t('products.inStock')}</p>
                        ) : (
                          <p className="text-xs text-red-600">{t('products.outOfStock')}</p>
                        )}
                      </div>
                    </Link>
                  ))}
                  <button
                    onClick={handleSearch}
                    className="w-full p-3 text-center text-red-600 hover:bg-red-50 font-semibold text-sm transition-luxury"
                  >
                    {t('search.viewAllResults')} "{query}"
                  </button>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <SearchIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="font-medium">{t('search.noResults')}</p>
                  <p className="text-sm mt-1">{t('search.tryDifferentKeywords')}</p>
                </div>
              )}
            </>
          ) : (
            <>
              {recentSearches.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100 flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    {t('search.recentSearches')}
                  </div>
                  {recentSearches.map((search) => (
                    <div
                      key={search}
                      className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 transition-luxury border-b border-gray-50"
                    >
                      <button
                        onClick={() => handleRecentSearchClick(search)}
                        className="flex-1 text-left text-gray-700 hover:text-red-600 text-sm"
                      >
                        {search}
                      </button>
                      <button
                        onClick={() => removeRecentSearch(search)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-luxury"
                        aria-label={t('aria.removeItem')}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div>
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100 flex items-center gap-2">
                  <TrendingUp className="w-3 h-3" />
                  {t('search.popularSearches')}
                </div>
                {popularSearches.map((search) => (
                  <button
                    key={search}
                    onClick={() => handleRecentSearchClick(search)}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-50 transition-luxury text-gray-700 hover:text-red-600 text-sm border-b border-gray-50 last:border-0"
                  >
                    {search}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
