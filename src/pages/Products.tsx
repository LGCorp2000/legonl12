import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Product, Theme, AgeRange } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Filter, X } from 'lucide-react';
import { PullToRefresh } from '../components/PullToRefresh';
import { MobileFilters } from '../components/MobileFilters';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import { useLanguage } from '../contexts/LanguageContext';
const PRICE_RANGES = [
  { label: 'Under €25', min: 0, max: 25 },
  { label: '€25 - €50', min: 25, max: 50 },
  { label: '€50 - €100', min: 50, max: 100 },
  { label: '€100 - €200', min: 100, max: 200 },
  { label: 'Over €200', min: 200, max: 9999 },
];

export function Products() {
  const { language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [ageRanges, setAgeRanges] = useState<AgeRange[]>([]);
  const [themeCounts, setThemeCounts] = useState<Record<string, number>>({});
  const [ageCounts, setAgeCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const PRODUCTS_PER_PAGE = 18;

  // Derive filter state directly from URL params (single source of truth) - memoized to prevent re-renders
  const selectedThemes = useMemo(() =>
    searchParams.get('themes')?.split(',').filter(Boolean) || [],
    [searchParams.get('themes')]
  );

  const selectedAges = useMemo(() =>
    searchParams.get('ages')?.split(',').filter(Boolean) || [],
    [searchParams.get('ages')]
  );

  const selectedPriceRange = useMemo(() =>
    searchParams.get('price') ? parseInt(searchParams.get('price')!) : null,
    [searchParams.get('price')]
  );

  const sortBy = searchParams.get('sort') || 'name';

  useEffect(() => {
    loadThemes();
    loadAgeRanges();
    loadFilterCounts();
  }, []);

  useEffect(() => {
    // Create abort controller to cancel previous requests
    const abortController = new AbortController();

    // Reset to page 1 when filters change
    setCurrentPage(1);

    // Load products with new filters
    const loadData = async () => {
      try {
        await loadProducts();
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Error loading products:', error);
        }
      }
    };

    loadData();

    return () => {
      abortController.abort();
    };
  }, [searchParams.toString(), language]);

  useEffect(() => {
    // Only load products and scroll when page number changes (not filters)
    if (currentPage > 1) {
      loadProducts();

      const productsGrid = document.getElementById('products-grid');
      if (productsGrid) {
        const offset = 100;
        const elementPosition = productsGrid.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }
  }, [currentPage]);

  const loadThemes = async () => {
    const { data } = await supabase
      .from('themes')
      .select('*')
      .order('name');
    setThemes(data || []);
  };

  const loadAgeRanges = async () => {
    const { data } = await supabase
      .from('age_ranges')
      .select('*')
      .order('min_age');
    setAgeRanges(data || []);
  };

  const loadFilterCounts = async () => {
    // Count products per theme using RPC for efficiency
    const { data: themeCountData, error: themeError } = await supabase.rpc('count_products_by_theme');

    console.log('Theme count data:', themeCountData, 'Error:', themeError);

    if (themeCountData) {
      const themeCounts: Record<string, number> = {};
      themeCountData.forEach((row: any) => {
        themeCounts[row.theme_id] = row.count;
      });
      console.log('Setting theme counts:', themeCounts);
      setThemeCounts(themeCounts);
    }

    // Count products per age range using RPC
    const { data: ageCountData, error: ageError } = await supabase.rpc('count_products_by_age_range');

    console.log('Age count data:', ageCountData, 'Error:', ageError);

    if (ageCountData) {
      const ageCounts: Record<string, number> = {};
      ageCountData.forEach((row: any) => {
        ageCounts[row.age_range_id] = row.count;
      });
      setAgeCounts(ageCounts);
    }
  };

  const loadProducts = async () => {
    setLoading(true);

    // Only scroll to top when on page 1 (filters changed, not pagination)
    if (currentPage === 1) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    // Count total products with filters
    let countQuery = supabase.from('products').select('*', { count: 'exact', head: true });

    // Filter by language availability
    if (language === 'nl') {
      countQuery = countQuery.not('name_nl', 'is', null);
    }

    if (selectedThemes.length > 0) {
      countQuery = countQuery.in('theme_id', selectedThemes);
    }

    if (selectedAges.length > 0) {
      countQuery = countQuery.in('age_range_id', selectedAges);
    }

    if (selectedPriceRange !== null) {
      const range = PRICE_RANGES[selectedPriceRange];
      countQuery = countQuery.gte('price', range.min).lte('price', range.max);
    }

    if (searchParams.get('featured') === 'true') {
      countQuery = countQuery.eq('is_featured', true);
    }

    const { count } = await countQuery;
    setTotalProducts(count || 0);
    setTotalPages(Math.ceil((count || 0) / PRODUCTS_PER_PAGE));

    // Load products for current page
    let query = supabase.from('products').select('*');

    // Filter by language availability
    if (language === 'nl') {
      query = query.not('name_nl', 'is', null);
    }

    if (selectedThemes.length > 0) {
      query = query.in('theme_id', selectedThemes);
    }

    if (selectedAges.length > 0) {
      query = query.in('age_range_id', selectedAges);
    }

    if (selectedPriceRange !== null) {
      const range = PRICE_RANGES[selectedPriceRange];
      query = query.gte('price', range.min).lte('price', range.max);
    }

    if (searchParams.get('featured') === 'true') {
      query = query.eq('is_featured', true);
    }

    switch (sortBy) {
      case 'price_asc':
        query = query.order('price', { ascending: true });
        break;
      case 'price_desc':
        query = query.order('price', { ascending: false });
        break;
      case 'newest':
        query = query.order('created_at', { ascending: false });
        break;
      default:
        query = query.order('name');
    }

    const from = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const to = from + PRODUCTS_PER_PAGE - 1;
    query = query.range(from, to);

    const { data } = await query;
    setProducts(data || []);
    setLoading(false);
  };

  const toggleTheme = (themeId: string) => {
    const params = new URLSearchParams(searchParams);
    const currentThemes = selectedThemes;

    if (currentThemes.includes(themeId)) {
      const newThemes = currentThemes.filter(id => id !== themeId);
      if (newThemes.length > 0) {
        params.set('themes', newThemes.join(','));
      } else {
        params.delete('themes');
      }
    } else {
      params.set('themes', [...currentThemes, themeId].join(','));
    }

    setSearchParams(params);
  };

  const toggleAge = (age: string) => {
    const params = new URLSearchParams(searchParams);
    const currentAges = selectedAges;

    if (currentAges.includes(age)) {
      const newAges = currentAges.filter(a => a !== age);
      if (newAges.length > 0) {
        params.set('ages', newAges.join(','));
      } else {
        params.delete('ages');
      }
    } else {
      params.set('ages', [...currentAges, age].join(','));
    }

    setSearchParams(params);
  };

  const clearFilters = () => {
    const params = new URLSearchParams(searchParams);
    params.delete('themes');
    params.delete('ages');
    params.delete('price');
    setSearchParams(params);
  };

  const activeFilterCount = selectedThemes.length + selectedAges.length + (selectedPriceRange !== null ? 1 : 0);

  const handleRefresh = async () => {
    await Promise.all([
      loadProducts(),
      loadFilterCounts(),
    ]);
  };

  const getSelectedThemeName = () => {
    if (selectedThemes.length === 1) {
      const theme = themes.find(t => t.id === selectedThemes[0]);
      return theme?.name || 'Products';
    }
    return 'All Products';
  };

  return (
    <>
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-white to-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
          <h1 className="text-2xl md:text-5xl font-black text-gray-900 mb-1 md:mb-3 tracking-tight animate-slide-up">{getSelectedThemeName()}</h1>
          <p className="text-sm md:text-xl text-gray-600 font-medium animate-fade-in" style={{ animationDelay: '0.1s' }}>
            {totalProducts > 0 ? `${totalProducts} products available` : 'Explore our complete collection'}
          </p>
        </div>
      </div>

      <div className="md:hidden bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex gap-2 overflow-x-auto px-4 py-3 scrollbar-hide">
          <button
            onClick={() => {
              const params = new URLSearchParams(searchParams);
              params.delete('themes');
              setSearchParams(params);
            }}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              selectedThemes.length === 0
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 active:bg-gray-200'
            }`}
          >
            All
          </button>
          {themes.filter(t => (themeCounts[t.id] || 0) > 0).slice(0, 10).map((theme) => (
            <button
              key={theme.id}
              onClick={() => {
                const params = new URLSearchParams(searchParams);
                if (selectedThemes.includes(theme.id)) {
                  params.delete('themes');
                } else {
                  params.set('themes', theme.id);
                }
                setSearchParams(params);
              }}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                selectedThemes.includes(theme.id)
                  ? 'bg-red-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 active:bg-gray-200'
              }`}
            >
              {theme.name}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className={`lg:w-64 ${showFilters ? 'block' : 'hidden lg:block'} transition-luxury`}>
            <div className="bg-white rounded-xl luxury-shadow p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-lg">Filters ({totalProducts})</h2>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-red-600 hover:text-red-700 font-medium transition-luxury"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-3">Theme</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {themes.filter(theme => (themeCounts[theme.id] || 0) > 0).map((theme) => (
                      <label key={theme.id} className="flex items-center justify-between cursor-pointer group">
                        <div className="flex items-center flex-1">
                          <input
                            type="checkbox"
                            checked={selectedThemes.includes(theme.id)}
                            onChange={() => toggleTheme(theme.id)}
                            className="rounded text-red-600 focus:ring-red-500 transition-luxury"
                          />
                          <span className="ml-2 text-sm group-hover:text-red-600 transition-luxury">{theme.name}</span>
                        </div>
                        <span className="text-xs text-gray-400 ml-2">({themeCounts[theme.id]})</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Age Range</h3>
                  <div className="space-y-2">
                    {ageRanges.filter(range => (ageCounts[range.id] || 0) > 0).map((range) => {
                      const displayLabel = language === 'nl' && range.label_nl ? range.label_nl : range.label;
                      return (
                        <label key={range.id} className="flex items-center justify-between cursor-pointer group">
                          <div className="flex items-center flex-1">
                            <input
                              type="checkbox"
                              checked={selectedAges.includes(range.id)}
                              onChange={() => toggleAge(range.id)}
                              className="rounded text-red-600 focus:ring-red-500 transition-luxury"
                            />
                            <span className="ml-2 text-sm group-hover:text-red-600 transition-luxury">{displayLabel}</span>
                          </div>
                          <span className="text-xs text-gray-400 ml-2">({ageCounts[range.id]})</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Price Range</h3>
                  <div className="space-y-2">
                    {PRICE_RANGES.map((range, index) => (
                      <label key={index} className="flex items-center cursor-pointer group">
                        <input
                          type="radio"
                          name="priceRange"
                          checked={selectedPriceRange === index}
                          onChange={() => {
                            const params = new URLSearchParams(searchParams);
                            params.set('price', index.toString());
                            setSearchParams(params);
                          }}
                          className="text-red-600 focus:ring-red-500 transition-luxury"
                        />
                        <span className="ml-2 text-sm group-hover:text-red-600 transition-luxury">{range.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1">
            <div className="bg-white rounded-xl luxury-shadow p-4 mb-6 flex items-center justify-between">
              <button
                onClick={() => setShowMobileFilters(true)}
                className="lg:hidden flex items-center space-x-2 text-gray-700 font-medium transition-luxury hover:text-red-600 p-3 -m-3"
              >
                <Filter className="w-5 h-5" />
                <span>Filters ({totalProducts})</span>
                {activeFilterCount > 0 && (
                  <span className="bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    const params = new URLSearchParams(searchParams);
                    if (e.target.value === 'name') {
                      params.delete('sort');
                    } else {
                      params.set('sort', e.target.value);
                    }
                    setSearchParams(params);
                  }}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-luxury"
                >
                  <option value="name">Name</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>

            {!loading && totalProducts > 0 && (
              <div className="mb-4 text-sm text-gray-600">
                Showing {((currentPage - 1) * PRODUCTS_PER_PAGE) + 1}-{Math.min(currentPage * PRODUCTS_PER_PAGE, totalProducts)} of {totalProducts} products
              </div>
            )}

            {loading ? (
              <div id="products-grid">
                <ProductGridSkeleton count={18} />
              </div>
            ) : products.length > 0 ? (
              <div id="products-grid" className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6 product-grid">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl luxury-shadow p-12 text-center">
                <p className="text-gray-500 text-lg">No products found matching your filters.</p>
                <button
                  onClick={clearFilters}
                  className="mt-4 text-red-600 hover:text-red-700 font-medium transition-luxury"
                >
                  Clear filters
                </button>
              </div>
            )}

            {!loading && totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-8">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-luxury"
                >
                  Previous
                </button>
                <div className="flex space-x-2">
                  {[...Array(totalPages)].map((_, i) => {
                    const page = i + 1;
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 2 && page <= currentPage + 2)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-4 py-2 rounded-lg transition-luxury ${
                            currentPage === page
                              ? 'bg-red-600 text-white'
                              : 'border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    } else if (page === currentPage - 3 || page === currentPage + 3) {
                      return <span key={page} className="px-2">...</span>;
                    }
                    return null;
                  })}
                </div>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-luxury"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>

    </PullToRefresh>

      <MobileFilters
        isOpen={showMobileFilters}
        onClose={() => setShowMobileFilters(false)}
        themes={themes}
        ageRanges={ageRanges}
        selectedThemes={selectedThemes}
        selectedAges={selectedAges}
        selectedPriceRange={selectedPriceRange}
        themeCounts={themeCounts}
        ageCounts={ageCounts}
        onThemeToggle={toggleTheme}
        onAgeToggle={toggleAge}
        onPriceChange={(index) => {
          const params = new URLSearchParams(searchParams);
          params.set('price', index.toString());
          setSearchParams(params);
        }}
        onClearAll={clearFilters}
        onApply={() => {}}
        resultCount={totalProducts}
      />
    </>
  );
}
