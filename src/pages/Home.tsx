import { useEffect, useState, lazy, Suspense, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { queryWithTimeout } from '../lib/supabaseWithTimeout';
import { Product, Theme, AgeRange } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ArrowRight, Shield, Truck, Filter, Clock, Package, Star, X, SlidersHorizontal } from 'lucide-react';
import { PullToRefresh } from '../components/PullToRefresh';
import { MobileFilters } from '../components/MobileFilters';
import { useLanguage } from '../contexts/LanguageContext';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import { isMobileDevice } from '../lib/mobile';

interface FlipDigitProps {
  value: number;
  prevValue: number;
  label: string;
  colorClass: string;
  textColorClass?: string;
}

function FlipDigit({ value, prevValue, label, colorClass, textColorClass = 'text-white' }: FlipDigitProps) {
  const [isFlipping, setIsFlipping] = useState(false);
  const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (value !== prevValue && !prefersReducedMotion) {
      setIsFlipping(true);
      const timer = setTimeout(() => setIsFlipping(false), 600);
      return () => clearTimeout(timer);
    }
  }, [value, prevValue, prefersReducedMotion]);

  const displayValue = String(value).padStart(2, '0');

  return (
    <div className={`${colorClass} rounded-xl p-2 text-center countdown-box-3d countdown-digit relative overflow-hidden`}>
      <div className={`hero-text text-2xl md:text-3xl ${textColorClass} ${isFlipping ? 'flip-animation' : ''}`}>
        {displayValue}
      </div>
      <div className={`text-[10px] font-bold ${textColorClass.includes('text-white') ? 'text-white/80' : 'text-[#1a1a1a]/60'} uppercase tracking-wide`}>
        {label}
      </div>
    </div>
  );
}

const RecentlyViewed = lazy(() => import('../components/RecentlyViewed').then(m => ({ default: m.RecentlyViewed })));
const FeaturedCollections = lazy(() => import('../components/FeaturedCollections').then(m => ({ default: m.FeaturedCollections })));
const FloatingBricks = lazy(() => import('../components/FloatingBricks').then(m => ({ default: m.FloatingBricks })));

const PRICE_RANGES = [
  { label: 'Under €25', min: 0, max: 25 },
  { label: '€25 - €50', min: 25, max: 50 },
  { label: '€50 - €100', min: 50, max: 100 },
  { label: '€100 - €200', min: 100, max: 200 },
  { label: 'Over €200', min: 200, max: 9999 },
];

const SALE_END_DATE = new Date('2026-01-07T03:05:29Z').getTime();

export function Home() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [ageRanges, setAgeRanges] = useState<AgeRange[]>([]);
  const [allProductsLoading, setAllProductsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 27, hours: 15, minutes: 22, seconds: 10 });
  const [prevTimeLeft, setPrevTimeLeft] = useState({ days: 27, hours: 15, minutes: 22, seconds: 10 });
  const [scrollY, setScrollY] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const saleCardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);
  const [saleCardInView, setSaleCardInView] = useState(false);
  const [videoInView, setVideoInView] = useState(false);
  const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [selectedAges, setSelectedAges] = useState<string[]>([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState('name');
  const [showAllThemes, setShowAllThemes] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [themeCounts, setThemeCounts] = useState<Record<string, number>>({});
  const [ageCounts, setAgeCounts] = useState<Record<string, number>>({});
  const PRODUCTS_PER_PAGE = 12;

  useEffect(() => {
    const mobile = isMobileDevice();
    setIsMobile(mobile);
    setAllProductsLoading(false);
    setIsInitialLoad(false);

    const initializePage = async () => {
      try {
        if (mobile) {
          setTimeout(() => {
            loadThemes();
            loadAgeRanges();
          }, 100);

          setTimeout(() => {
            loadFilterCounts();
          }, 500);
        } else {
          await Promise.allSettled([
            loadThemes(),
            loadAgeRanges(),
            loadFilterCounts()
          ]);
        }
      } catch (error) {
        console.error('Failed to initialize home page:', error);
      }
    };

    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(() => initializePage());
    } else {
      setTimeout(initializePage, 0);
    }

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    const calculateTimeLeft = () => {
      const remaining = Math.max(0, SALE_END_DATE - Date.now());

      const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
      const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

      return { days, hours, minutes, seconds };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        setPrevTimeLeft(prev);
        return calculateTimeLeft();
      });
    }, 1000);

    const observerOptions = {
      threshold: 0.2,
      rootMargin: '0px 0px -50px 0px'
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach(entry => {
        if (entry.target === saleCardRef.current) {
          setSaleCardInView(entry.isIntersecting);
        }
        if (entry.target === videoRef.current) {
          setVideoInView(entry.isIntersecting);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    if (saleCardRef.current) observer.observe(saleCardRef.current);
    if (videoRef.current) observer.observe(videoRef.current);

    return () => {
      clearInterval(timer);
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedThemes, selectedAges, selectedPriceRange, sortBy, language]);

  useEffect(() => {
    loadAllProducts();

    // Scroll to products section when page changes
    if (currentPage > 1) {
      const productsSection = document.getElementById('products-section');
      if (productsSection) {
        const offset = 100;
        const elementPosition = productsSection.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }
  }, [selectedThemes, selectedAges, selectedPriceRange, sortBy, currentPage, language]);

  const loadThemes = async () => {
    try {
      const { data } = await queryWithTimeout(() =>
        supabase
          .from('themes')
          .select('*')
          .order('name')
      , 3000);
      setThemes(data || []);
    } catch (error) {
      console.error('Failed to load themes:', error);
    }
  };

  const loadAgeRanges = async () => {
    try {
      const { data } = await queryWithTimeout(() =>
        supabase
          .from('age_ranges')
          .select('*')
          .order('min_age')
      , 3000);
      setAgeRanges(data || []);
    } catch (error) {
      console.error('Failed to load age ranges:', error);
    }
  };

  const loadFilterCounts = async () => {
    try {
      const { data: themeCountData } = await queryWithTimeout(() =>
        supabase.rpc('count_products_by_theme')
      , 3000);

      if (themeCountData) {
        const themeCounts: Record<string, number> = {};
        themeCountData.forEach((row: any) => {
          themeCounts[row.theme_id] = row.count;
        });
        setThemeCounts(themeCounts);
      }

      const { data: ageCountData } = await queryWithTimeout(() =>
        supabase.rpc('count_products_by_age_range')
      , 3000);

      if (ageCountData) {
        const ageCounts: Record<string, number> = {};
        ageCountData.forEach((row: any) => {
          ageCounts[row.age_range_id] = row.count;
        });
        setAgeCounts(ageCounts);
      }
    } catch (error) {
      console.error('Failed to load filter counts:', error);
    }
  };

  const loadAllProducts = async () => {
    try {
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

      const { count } = await Promise.race([
        countQuery,
        new Promise<any>((resolve) => setTimeout(() => resolve({ count: 0 }), 3000))
      ]);

      setTotalProducts(count || 0);
      setTotalPages(Math.ceil((count || 0) / PRODUCTS_PER_PAGE));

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

      const { data } = await Promise.race([
        query,
        new Promise<any>((resolve) => setTimeout(() => resolve({ data: [] }), 3000))
      ]);

      setAllProducts(data || []);
    } catch (error) {
      console.error('Failed to load products:', error);
      setAllProducts([]);
    }
  };

  const toggleTheme = (themeId: string) => {
    setSelectedThemes(prev =>
      prev.includes(themeId) ? prev.filter(id => id !== themeId) : [...prev, themeId]
    );
  };

  const toggleAge = (age: string) => {
    setSelectedAges(prev =>
      prev.includes(age) ? prev.filter(a => a !== age) : [...prev, age]
    );
  };

  const clearFilters = () => {
    setSelectedThemes([]);
    setSelectedAges([]);
    setSelectedPriceRange(null);
  };

  const activeFilterCount = selectedThemes.length + selectedAges.length + (selectedPriceRange !== null ? 1 : 0);

  const handleRefresh = async () => {
    await Promise.all([
      loadAllProducts(),
      loadFilterCounts(),
    ]);
  };

  const parallaxOffset = prefersReducedMotion ? 0 : scrollY;

  return (
    <>
    <PullToRefresh onRefresh={handleRefresh}>
    <div className="bg-white">
      <section className="relative text-white overflow-hidden min-h-[60vh] md:min-h-[50vh]" style={{ background: 'linear-gradient(135deg, #C41E3A 0%, #A91B2E 25%, #8B0000 50%, #6B0F1A 75%, #4A0A12 100%)' }}>
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse 100% 80% at 30% 20%, rgba(255,215,0,0.12) 0%, transparent 50%), radial-gradient(ellipse 80% 60% at 70% 80%, rgba(255,180,0,0.08) 0%, transparent 45%), radial-gradient(ellipse 60% 40% at 90% 30%, rgba(255,255,255,0.05) 0%, transparent 40%)',
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/30" />

          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M0 0h40v40H0V0zm1 1v38h38V1H1zm19 9l8 8-8 8-8-8 8-8z\' fill=\'%23FFD700\' fill-opacity=\'1\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")',
            }}
          />

          <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-[#FFD700]/5 to-transparent" />
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#FFD700]/3 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/20 to-transparent" />

        </div>

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 lg:gap-10 py-8 md:py-12 items-center">
            <div className="flex justify-center lg:justify-start w-full">
              <div
                ref={videoRef}
                className={`relative w-full gpu-accelerated scroll-reveal-left ${videoInView || prefersReducedMotion ? 'in-view' : ''}`}
              >
                <div className="absolute -left-8 top-1/2 -translate-y-1/2 hidden lg:block">
                  <div className="w-24 h-[2px] bg-gradient-to-r from-transparent via-[#FFD700]/60 to-[#FFD700]" />
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#FFD700] shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
                </div>
                <div className="absolute -right-8 top-1/2 -translate-y-1/2 hidden lg:block">
                  <div className="w-24 h-[2px] bg-gradient-to-l from-transparent via-[#FFD700]/60 to-[#FFD700]" />
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#FFD700] shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
                </div>
                <div className="absolute left-1/2 -translate-x-1/2 -top-8 hidden md:block">
                  <div className="h-16 w-[2px] bg-gradient-to-b from-transparent via-[#FFD700]/60 to-[#FFD700]" />
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#FFD700] shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
                </div>
                <div className="absolute left-1/2 -translate-x-1/2 -bottom-8 hidden md:block">
                  <div className="h-16 w-[2px] bg-gradient-to-t from-transparent via-[#FFD700]/60 to-[#FFD700]" />
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#FFD700] shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
                </div>

                <div className="relative p-3 md:p-4">
                  <div className="absolute top-0 left-0 w-12 h-12 md:w-16 md:h-16">
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#FFD700] via-[#FFC125] to-transparent shadow-[0_0_10px_rgba(255,215,0,0.5)]" />
                    <div className="absolute top-0 left-0 h-full w-[3px] bg-gradient-to-b from-[#FFD700] via-[#FFC125] to-transparent shadow-[0_0_10px_rgba(255,215,0,0.5)]" />
                    <div className="absolute top-0 left-0 w-3 h-3 md:w-4 md:h-4 rounded-full bg-[#FFD700] shadow-[0_0_12px_rgba(255,215,0,0.8),inset_0_1px_2px_rgba(255,255,255,0.5)]" style={{ transform: 'translate(-25%, -25%)' }} />
                  </div>
                  <div className="absolute top-0 right-0 w-12 h-12 md:w-16 md:h-16">
                    <div className="absolute top-0 right-0 w-full h-[3px] bg-gradient-to-l from-[#FFD700] via-[#FFC125] to-transparent shadow-[0_0_10px_rgba(255,215,0,0.5)]" />
                    <div className="absolute top-0 right-0 h-full w-[3px] bg-gradient-to-b from-[#FFD700] via-[#FFC125] to-transparent shadow-[0_0_10px_rgba(255,215,0,0.5)]" />
                    <div className="absolute top-0 right-0 w-3 h-3 md:w-4 md:h-4 rounded-full bg-[#FFD700] shadow-[0_0_12px_rgba(255,215,0,0.8),inset_0_1px_2px_rgba(255,255,255,0.5)]" style={{ transform: 'translate(25%, -25%)' }} />
                  </div>
                  <div className="absolute bottom-0 left-0 w-12 h-12 md:w-16 md:h-16">
                    <div className="absolute bottom-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#FFD700] via-[#FFC125] to-transparent shadow-[0_0_10px_rgba(255,215,0,0.5)]" />
                    <div className="absolute bottom-0 left-0 h-full w-[3px] bg-gradient-to-t from-[#FFD700] via-[#FFC125] to-transparent shadow-[0_0_10px_rgba(255,215,0,0.5)]" />
                    <div className="absolute bottom-0 left-0 w-3 h-3 md:w-4 md:h-4 rounded-full bg-[#FFD700] shadow-[0_0_12px_rgba(255,215,0,0.8),inset_0_1px_2px_rgba(255,255,255,0.5)]" style={{ transform: 'translate(-25%, 25%)' }} />
                  </div>
                  <div className="absolute bottom-0 right-0 w-12 h-12 md:w-16 md:h-16">
                    <div className="absolute bottom-0 right-0 w-full h-[3px] bg-gradient-to-l from-[#FFD700] via-[#FFC125] to-transparent shadow-[0_0_10px_rgba(255,215,0,0.5)]" />
                    <div className="absolute bottom-0 right-0 h-full w-[3px] bg-gradient-to-t from-[#FFD700] via-[#FFC125] to-transparent shadow-[0_0_10px_rgba(255,215,0,0.5)]" />
                    <div className="absolute bottom-0 right-0 w-3 h-3 md:w-4 md:h-4 rounded-full bg-[#FFD700] shadow-[0_0_12px_rgba(255,215,0,0.8),inset_0_1px_2px_rgba(255,255,255,0.5)]" style={{ transform: 'translate(25%, 25%)' }} />
                  </div>

                  <div
                    className="relative rounded-lg overflow-hidden"
                    style={{
                      boxShadow: '0 0 0 2px rgba(255,215,0,0.3), 0 25px 50px -12px rgba(0,0,0,0.5), inset 0 0 30px rgba(255,215,0,0.1)',
                    }}
                  >
                    <video
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="block w-full h-auto"
                      preload="metadata"
                      poster="/banner1.webp"
                    >
                      <source src="/banner.mp4" type="video/mp4" />
                    </video>
                    <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: 'inset 0 0 60px rgba(255,215,0,0.15)' }} />
                  </div>
                </div>
              </div>
            </div>

            <div
              ref={saleCardRef}
              className={`flex justify-center lg:justify-end scroll-reveal-right ${saleCardInView || prefersReducedMotion ? 'in-view' : ''}`}
            >
              <div className="relative w-full p-3 md:p-4">
                <div className="absolute top-0 left-0 w-10 h-10 md:w-12 md:h-12">
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#FFD700] to-transparent shadow-[0_0_8px_rgba(255,215,0,0.4)]" />
                  <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-[#FFD700] to-transparent shadow-[0_0_8px_rgba(255,215,0,0.4)]" />
                  <div className="absolute top-0 left-0 w-2 h-2 md:w-3 md:h-3 rounded-full bg-[#FFD700] shadow-[0_0_10px_rgba(255,215,0,0.7)]" style={{ transform: 'translate(-25%, -25%)' }} />
                </div>
                <div className="absolute top-0 right-0 w-10 h-10 md:w-12 md:h-12">
                  <div className="absolute top-0 right-0 w-full h-[2px] bg-gradient-to-l from-[#FFD700] to-transparent shadow-[0_0_8px_rgba(255,215,0,0.4)]" />
                  <div className="absolute top-0 right-0 h-full w-[2px] bg-gradient-to-b from-[#FFD700] to-transparent shadow-[0_0_8px_rgba(255,215,0,0.4)]" />
                  <div className="absolute top-0 right-0 w-2 h-2 md:w-3 md:h-3 rounded-full bg-[#FFD700] shadow-[0_0_10px_rgba(255,215,0,0.7)]" style={{ transform: 'translate(25%, -25%)' }} />
                </div>
                <div className="absolute bottom-0 left-0 w-10 h-10 md:w-12 md:h-12">
                  <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#FFD700] to-transparent shadow-[0_0_8px_rgba(255,215,0,0.4)]" />
                  <div className="absolute bottom-0 left-0 h-full w-[2px] bg-gradient-to-t from-[#FFD700] to-transparent shadow-[0_0_8px_rgba(255,215,0,0.4)]" />
                  <div className="absolute bottom-0 left-0 w-2 h-2 md:w-3 md:h-3 rounded-full bg-[#FFD700] shadow-[0_0_10px_rgba(255,215,0,0.7)]" style={{ transform: 'translate(-25%, 25%)' }} />
                </div>
                <div className="absolute bottom-0 right-0 w-10 h-10 md:w-12 md:h-12">
                  <div className="absolute bottom-0 right-0 w-full h-[2px] bg-gradient-to-l from-[#FFD700] to-transparent shadow-[0_0_8px_rgba(255,215,0,0.4)]" />
                  <div className="absolute bottom-0 right-0 h-full w-[2px] bg-gradient-to-t from-[#FFD700] to-transparent shadow-[0_0_8px_rgba(255,215,0,0.4)]" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 md:w-3 md:h-3 rounded-full bg-[#FFD700] shadow-[0_0_10px_rgba(255,215,0,0.7)]" style={{ transform: 'translate(25%, 25%)' }} />
                </div>

                <div
                  className="relative bg-gradient-to-br from-[#1a1a1a] via-[#2a2a2a] to-[#1a1a1a] rounded-lg overflow-hidden"
                  style={{
                    boxShadow: '0 0 0 2px rgba(255,215,0,0.2), 0 25px 50px -12px rgba(0,0,0,0.5)',
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#FFD700]/5 via-transparent to-[#FFD700]/3" />

                  <div className="relative px-5 py-3 text-center border-b border-[#FFD700]/20">
                    <span className="text-[#FFD700] font-semibold text-xs uppercase tracking-[0.2em]">{t('home.sale.limitedTime')}</span>
                  </div>

                  <div className="relative p-6 md:p-8">
                    <div className="text-center mb-6">
                      <p className="text-xs font-medium text-white/50 uppercase tracking-[0.15em] mb-3">{t('home.sale.onSelectedSets')}</p>
                      <h3 className="text-2xl md:text-3xl font-bold text-white mb-5">{t('home.sale.newYearSale')}</h3>
                      <div className="flex items-center justify-center gap-3">
                        <span className="px-3 py-1.5 bg-[#FFD700]/10 border border-[#FFD700]/30 rounded-md text-sm font-bold text-[#FFD700] uppercase tracking-wider">{t('home.sale.upTo')}</span>
                        <span className="text-5xl md:text-6xl font-black text-[#FFD700] drop-shadow-[0_0_20px_rgba(255,215,0,0.3)]">40%</span>
                        <span className="px-3 py-1.5 bg-[#FFD700] rounded-md text-sm font-black text-[#1a1a1a] uppercase tracking-wider">{t('home.sale.off')}</span>
                      </div>
                    </div>

                    <div className="bg-black/40 rounded-lg p-5 border border-[#FFD700]/10">
                      <div className="flex items-center justify-center gap-2 mb-4">
                        <Clock className="w-3.5 h-3.5 text-[#FFD700]/60" />
                        <span className="text-xs font-medium uppercase tracking-[0.15em] text-white/50">{t('home.sale.saleEndsIn')}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 md:gap-3">
                        <FlipDigit
                          value={timeLeft.days}
                          prevValue={prevTimeLeft.days}
                          label={t('home.sale.days')}
                          colorClass="bg-[#FFD700]"
                          textColorClass="text-[#1a1a1a]"
                        />
                        <FlipDigit
                          value={timeLeft.hours}
                          prevValue={prevTimeLeft.hours}
                          label={t('home.sale.hrs')}
                          colorClass="bg-[#FFD700]"
                          textColorClass="text-[#1a1a1a]"
                        />
                        <FlipDigit
                          value={timeLeft.minutes}
                          prevValue={prevTimeLeft.minutes}
                          label={t('home.sale.min')}
                          colorClass="bg-[#FFD700]"
                          textColorClass="text-[#1a1a1a]"
                        />
                        <FlipDigit
                          value={timeLeft.seconds}
                          prevValue={prevTimeLeft.seconds}
                          label={t('home.sale.sec')}
                          colorClass="bg-[#C41E3A]"
                          textColorClass="text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<div className="h-64"></div>}>
        <FeaturedCollections />
      </Suspense>

      <section id="products-section" className="py-12 md:py-24 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        <Suspense fallback={null}>
          <FloatingBricks count={8} />
        </Suspense>
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#D01012] via-[#FFD700] to-[#0055BF]" />
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
          <div className="mb-8 md:mb-14 text-center lg:text-left">
            <h2 className="hero-text text-3xl sm:text-5xl md:text-6xl text-gray-900 mb-3 md:mb-4 tracking-tight">{t('home.browseAllProducts')}</h2>
            <p className="text-base sm:text-xl text-gray-500 font-medium max-w-2xl">{t('home.browseDescription')}</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            <aside className={`lg:w-72 ${showFilters ? 'block' : 'hidden lg:block'} transition-luxury`}>
              <div className="bg-white rounded-2xl luxury-shadow p-6 sticky top-24 transition-luxury">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg flex items-center">
                    <Filter className="w-5 h-5 mr-2" />
                    {t('products.filters')} ({totalProducts})
                  </h3>
                  {activeFilterCount > 0 && (
                    <button
                      onClick={clearFilters}
                      className="text-sm text-red-600 hover:text-red-700 font-medium"
                    >
                      {t('home.clearAll')}
                    </button>
                  )}
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="font-semibold mb-3 text-gray-900">Theme</h4>
                    <div className={`space-y-2 pr-2 overflow-hidden transition-all duration-500 ${
                      showAllThemes ? 'max-h-96 overflow-y-auto' : 'max-h-64'
                    }`}>
                      {(showAllThemes ? themes : themes.slice(0, 10)).filter(theme => (themeCounts[theme.id] || 0) > 0).map((theme) => (
                        <label
                          key={theme.id}
                          className="flex items-center justify-between cursor-pointer group animate-fade-in"
                        >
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
                    {themes.filter(theme => (themeCounts[theme.id] || 0) > 0).length > 10 && (
                      <button
                        onClick={() => setShowAllThemes(!showAllThemes)}
                        className="mt-3 text-sm text-red-600 hover:text-red-700 font-medium transition-luxury flex items-center group"
                      >
                        {showAllThemes ? (
                          <>
                            Show less
                            <svg className="w-4 h-4 ml-1 transform rotate-180 group-hover:-translate-y-0.5 transition-luxury" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </>
                        ) : (
                          <>
                            View all {themes.filter(theme => (themeCounts[theme.id] || 0) > 0).length} themes
                            <svg className="w-4 h-4 ml-1 group-hover:translate-y-0.5 transition-luxury" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="border-t pt-6">
                    <h4 className="font-semibold mb-3 text-gray-900">Age Range</h4>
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
                                className="rounded text-red-600 focus:ring-red-500"
                              />
                              <span className="ml-2 text-sm group-hover:text-red-600 transition-colors">{displayLabel}</span>
                            </div>
                            <span className="text-xs text-gray-400 ml-2">({ageCounts[range.id]})</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t pt-6">
                    <h4 className="font-semibold mb-3 text-gray-900">Price Range</h4>
                    <div className="space-y-2">
                      {PRICE_RANGES.map((range, index) => (
                        <label key={index} className="flex items-center cursor-pointer group">
                          <input
                            type="radio"
                            name="priceRange"
                            checked={selectedPriceRange === index}
                            onChange={() => setSelectedPriceRange(index)}
                            className="text-red-600 focus:ring-red-500"
                          />
                          <span className="ml-2 text-sm group-hover:text-red-600 transition-colors">{range.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            <div className="flex-1">
              <div className="bg-white rounded-xl luxury-shadow p-4 mb-4 flex flex-wrap items-center justify-between gap-4">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden flex items-center gap-2 text-gray-700 font-semibold px-4 py-2.5 rounded-xl bg-gray-50 active:bg-gray-100 transition-all"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>{t('products.filters')}</span>
                  {activeFilterCount > 0 && (
                    <span className="bg-red-600 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600 hidden sm:inline">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-300 text-sm bg-white transition-all"
                  >
                    <option value="name">Name</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="newest">Newest</option>
                  </select>
                </div>

                <Link
                  to="/products"
                  className="text-sm text-red-600 hover:text-red-700 font-semibold hidden sm:flex items-center group transition-luxury"
                >
                  View All Products
                  <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-luxury" />
                </Link>
              </div>

              {activeFilterCount > 0 && (
                <div className="lg:hidden mb-4 -mx-4 px-4 overflow-x-auto scrollbar-hide">
                  <div className="flex gap-2 pb-1">
                    {selectedThemes.map(themeId => {
                      const theme = themes.find(t => t.id === themeId);
                      if (!theme) return null;
                      return (
                        <button
                          key={themeId}
                          onClick={() => toggleTheme(themeId)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm font-medium whitespace-nowrap border border-red-200 active:bg-red-100 transition-colors"
                        >
                          {theme.name}
                          <X className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                    {selectedAges.map(ageId => {
                      const age = ageRanges.find(a => a.id === ageId);
                      if (!age) return null;
                      const displayLabel = language === 'nl' && age.label_nl ? age.label_nl : age.label;
                      return (
                        <button
                          key={ageId}
                          onClick={() => toggleAge(ageId)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium whitespace-nowrap border border-blue-200 active:bg-blue-100 transition-colors"
                        >
                          {displayLabel}
                          <X className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                    {selectedPriceRange !== null && (
                      <button
                        onClick={() => setSelectedPriceRange(null)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-sm font-medium whitespace-nowrap border border-green-200 active:bg-green-100 transition-colors"
                      >
                        {PRICE_RANGES[selectedPriceRange].label}
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={clearFilters}
                      className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full text-sm font-medium whitespace-nowrap active:bg-gray-200 transition-colors"
                    >
                      {t('home.clearAll')}
                    </button>
                  </div>
                </div>
              )}

              {!allProductsLoading && totalProducts > 0 && (
                <div className="mb-4 text-sm text-gray-600">
                  Showing {((currentPage - 1) * PRODUCTS_PER_PAGE) + 1}-{Math.min(currentPage * PRODUCTS_PER_PAGE, totalProducts)} of {totalProducts} products
                </div>
              )}

              {allProductsLoading ? (
                <ProductGridSkeleton count={12} />
              ) : allProducts.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 product-grid">
                  {allProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-xl luxury-shadow p-12 text-center">
                  <p className="text-gray-500 text-lg mb-4">No products found matching your filters.</p>
                  <button
                    onClick={clearFilters}
                    className="text-red-600 hover:text-red-700 font-medium transition-luxury"
                  >
                    Clear filters
                  </button>
                </div>
              )}

              {!allProductsLoading && totalPages > 1 && (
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
      </section>

      <Suspense fallback={<div className="h-64"></div>}>
        <RecentlyViewed />
      </Suspense>
    </div>
    </PullToRefresh>

      <MobileFilters
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        themes={themes}
        ageRanges={ageRanges}
        selectedThemes={selectedThemes}
        selectedAges={selectedAges}
        selectedPriceRange={selectedPriceRange}
        themeCounts={themeCounts}
        ageCounts={ageCounts}
        onThemeToggle={toggleTheme}
        onAgeToggle={toggleAge}
        onPriceChange={setSelectedPriceRange}
        onClearAll={clearFilters}
        onApply={() => {}}
        resultCount={totalProducts}
      />
    </>
  );
}
