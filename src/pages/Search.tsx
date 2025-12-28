import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Search as SearchIcon, Clock, TrendingUp } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { expandSearchQuery } from '../lib/fuzzySearch';
import { EmptyState } from '../components/EmptyState';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import { analytics } from '../lib/analytics';

interface PopularSearch {
  query: string;
  search_count: number;
  avg_results: number;
}

interface RecentSearch {
  query: string;
  results_count: number;
  created_at: string;
}

export function Search() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const { user } = useAuth();
  const { language } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [popularSearches, setPopularSearches] = useState<PopularSearch[]>([]);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [didYouMean, setDidYouMean] = useState<string | null>(null);

  useEffect(() => {
    if (query) {
      searchProducts();
    } else {
      loadSearchSuggestions();
    }
  }, [query]);

  const loadSearchSuggestions = async () => {
    setLoading(true);

    const { data: popular } = await supabase.rpc('get_popular_searches', { limit_count: 10 });
    setPopularSearches(popular || []);

    if (user) {
      const { data: recent } = await supabase.rpc('get_recent_user_searches', {
        search_user_id: user.id,
        limit_count: 5,
      });
      setRecentSearches(recent || []);
    }

    setLoading(false);
  };

  const levenshteinDistance = (str1: string, str2: string): number => {
    const matrix: number[][] = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  };

  const findSimilarQuery = async (searchQuery: string) => {
    const { data: allProducts } = await supabase
      .from('products')
      .select('name, sku')
      .limit(200);

    if (!allProducts) return null;

    const normalizedQuery = searchQuery.toLowerCase();
    let bestMatch: string | null = null;
    let bestDistance = Infinity;

    for (const product of allProducts) {
      const productName = product.name.toLowerCase();
      const words = productName.split(' ');

      for (const word of words) {
        if (word.length >= 4) {
          const wordDistance = levenshteinDistance(normalizedQuery, word);
          if (wordDistance < bestDistance && wordDistance <= 2 && wordDistance > 0) {
            bestDistance = wordDistance;
            bestMatch = word;
          }
        }
      }
    }

    return bestMatch;
  };

  const searchProducts = async () => {
    setLoading(true);

    const expandedQueries = expandSearchQuery(query);

    const orConditions = expandedQueries.map(q => {
      if (language === 'nl') {
        return `name.ilike.%${q}%,description.ilike.%${q}%,name_nl.ilike.%${q}%,description_nl.ilike.%${q}%,sku.ilike.%${q}%`;
      }
      return `name.ilike.%${q}%,description.ilike.%${q}%,sku.ilike.%${q}%`;
    }).join(',');

    let searchQuery = supabase
      .from('products')
      .select('*')
      .or(orConditions);

    const { data } = await searchQuery.order('name');

    setProducts(data || []);

    await analytics.trackSearch(query, data?.length || 0, user?.id);

    if (!data || data.length === 0) {
      const suggestion = await findSimilarQuery(query);
      setDidYouMean(suggestion);
    } else {
      setDidYouMean(null);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!query ? (
          <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Search LEGO Sets</h1>
              <p className="text-gray-600">Start typing to find your favorite LEGO sets</p>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {popularSearches.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <TrendingUp className="w-6 h-6 text-red-600" />
                      <h2 className="text-xl font-bold text-gray-900">Popular Searches</h2>
                    </div>
                    <div className="space-y-2">
                      {popularSearches.map((search, idx) => (
                        <button
                          key={idx}
                          onClick={() => navigate(`/search?q=${encodeURIComponent(search.query)}`)}
                          className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors text-left"
                        >
                          <span className="text-gray-900 font-medium">{search.query}</span>
                          <span className="text-sm text-gray-500">{search.search_count} searches</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {recentSearches.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Clock className="w-6 h-6 text-blue-600" />
                      <h2 className="text-xl font-bold text-gray-900">Your Recent Searches</h2>
                    </div>
                    <div className="space-y-2">
                      {recentSearches.map((search, idx) => (
                        <button
                          key={idx}
                          onClick={() => navigate(`/search?q=${encodeURIComponent(search.query)}`)}
                          className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors text-left"
                        >
                          <span className="text-gray-900 font-medium">{search.query}</span>
                          <span className="text-sm text-gray-500">{search.results_count} results</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Search Results</h1>
              <p className="text-gray-600">
                {loading ? 'Searching...' : `Found ${products.length} result${products.length !== 1 ? 's' : ''} for "${query}"`}
              </p>
              {didYouMean && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <p className="text-blue-900">
                    Did you mean:{' '}
                    <button
                      onClick={() => navigate(`/search?q=${encodeURIComponent(didYouMean)}`)}
                      className="font-semibold text-blue-600 hover:text-blue-700 underline"
                    >
                      {didYouMean}
                    </button>
                    ?
                  </p>
                </div>
              )}
            </div>

            {loading ? (
              <ProductGridSkeleton count={8} />
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={() => analytics.trackSearchClick(product.id)}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                type="search"
                message={`We couldn't find any products matching "${query}". Try different keywords or browse our collections.`}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
