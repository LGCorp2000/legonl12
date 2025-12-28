import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Star, ThumbsUp, Filter, ChevronDown, Plus, X, Check, Loader2, Shield, Lock, CreditCard, Truck, Award, Flag, CheckCircle, AlertTriangle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../contexts/LanguageContext';

interface Review {
  id: string;
  order_number: string;
  rating: number;
  title: string;
  content: string;
  helpful_count: number;
  created_at: string;
  language?: string;
  store_response?: string;
  store_response_at?: string;
  product: {
    name: string;
    id: string;
  };
}

interface OrderItem {
  product_id: string;
  product: {
    id: string;
    name: string;
  };
}

interface RatingStats {
  averageRating: number;
  totalReviews: number;
  distribution: { [key: number]: number };
}

const REVIEWS_PER_PAGE = 10;

export function Reviews() {
  const { t, language } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<RatingStats>({
    averageRating: 0,
    totalReviews: 0,
    distribution: {},
  });
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'recent' | 'helpful' | 'rating'>('rating');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [showAddReview, setShowAddReview] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [verifyingOrder, setVerifyingOrder] = useState(false);
  const [orderVerified, setOrderVerified] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [reviewerName] = useState('Verified Buyer');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportingReviewId, setReportingReviewId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reportEmail, setReportEmail] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);

  useEffect(() => {
    loadReviews();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
    setCurrentPage(1); // Reset to page 1 when filters change
  }, [reviews, filterRating, sortBy]);

  const loadReviews = async () => {
    const { data: reviewsData } = await supabase
      .from('product_reviews')
      .select(`
        id,
        order_number,
        rating,
        title,
        content,
        helpful_count,
        created_at,
        language,
        store_response,
        store_response_at,
        product:products(id, name)
      `)
      .order('rating', { ascending: false })
      .order('created_at', { ascending: false });

    if (reviewsData) {
      setReviews(reviewsData as any);
      calculateStats(reviewsData);
    }

    setLoading(false);
  };

  const calculateStats = (reviewsData: any[]) => {
    const totalReviews = reviewsData.length;
    const sumRatings = reviewsData.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalReviews > 0 ? sumRatings / totalReviews : 0;

    const distribution: { [key: number]: number } = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviewsData.forEach((r) => {
      distribution[r.rating] = (distribution[r.rating] || 0) + 1;
    });

    setStats({ averageRating, totalReviews, distribution });
  };

  const applyFiltersAndSort = () => {
    let filtered = [...reviews];

    if (filterRating !== null) {
      filtered = filtered.filter((r) => r.rating === filterRating);
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'helpful':
          return b.helpful_count - a.helpful_count;
        case 'rating':
          const aLangPriority = a.language === 'nl' ? 0 : (a.language === 'fr' ? 1 : 2);
          const bLangPriority = b.language === 'nl' ? 0 : (b.language === 'fr' ? 1 : 2);
          if (aLangPriority !== bLangPriority) {
            return aLangPriority - bLangPriority;
          }
          if (b.rating !== a.rating) {
            return b.rating - a.rating;
          }
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'recent':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    setFilteredReviews(filtered);
  };

  const handleHelpful = async (reviewId: string) => {
    const review = reviews.find((r) => r.id === reviewId);
    if (!review) return;

    await supabase
      .from('product_reviews')
      .update({ helpful_count: review.helpful_count + 1 })
      .eq('id', reviewId);

    loadReviews();
  };

  const verifyOrder = async () => {
    if (!orderNumber.trim()) return;

    setVerifyingOrder(true);
    setOrderError('');
    setOrderVerified(false);
    setOrderItems([]);

    const { data: order, error } = await supabase
      .from('orders')
      .select('id, order_number, status')
      .eq('order_number', orderNumber.trim().toUpperCase())
      .maybeSingle();

    if (error || !order) {
      setOrderError(t('reviewsPage.orderNotFound'));
      setVerifyingOrder(false);
      return;
    }

    const { data: items } = await supabase
      .from('order_items')
      .select('product_id, product:products(id, name)')
      .eq('order_id', order.id);

    if (items && items.length > 0) {
      setOrderItems(items as any);
      setOrderVerified(true);
      setSelectedProduct((items[0] as any).product?.id || '');
    } else {
      setOrderError(t('reviewsPage.orderNotFound'));
    }

    setVerifyingOrder(false);
  };

  const submitReview = async () => {
    if (!selectedProduct || !reviewTitle.trim() || !reviewContent.trim()) return;

    setSubmitting(true);

    const { error } = await supabase
      .from('product_reviews')
      .insert({
        product_id: selectedProduct,
        order_number: orderNumber.trim().toUpperCase(),
        rating: reviewRating,
        title: reviewTitle.trim(),
        content: reviewContent.trim(),
        reviewer_name: reviewerName.trim(),
        status: 'pending',
        language: language,
        helpful_count: 0,
      });

    setSubmitting(false);

    if (!error) {
      setSubmitted(true);
    }
  };

  const resetReviewForm = () => {
    setShowAddReview(false);
    setOrderNumber('');
    setOrderVerified(false);
    setOrderError('');
    setOrderItems([]);
    setSelectedProduct('');
    setReviewRating(5);
    setReviewTitle('');
    setReviewContent('');
    setSubmitted(false);
  };

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const sizeClasses = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-8 h-8',
    };

    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClasses[size]} ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const getPercentage = (count: number) => {
    return stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
  };

  const getSatisfactionPercentage = () => {
    const satisfied = (stats.distribution[5] || 0) + (stats.distribution[4] || 0);
    return stats.totalReviews > 0 ? Math.round((satisfied / stats.totalReviews) * 100) : 0;
  };

  const getTrustGrade = () => {
    const avg = stats.averageRating;
    if (avg >= 4.5) return { label: t('reviewsPage.excellent'), color: 'bg-emerald-500', textColor: 'text-emerald-700', bgLight: 'bg-emerald-50' };
    if (avg >= 4.0) return { label: t('reviewsPage.great'), color: 'bg-green-500', textColor: 'text-green-700', bgLight: 'bg-green-50' };
    if (avg >= 3.5) return { label: t('reviewsPage.good'), color: 'bg-lime-500', textColor: 'text-lime-700', bgLight: 'bg-lime-50' };
    if (avg >= 3.0) return { label: t('reviewsPage.average'), color: 'bg-yellow-500', textColor: 'text-yellow-700', bgLight: 'bg-yellow-50' };
    return { label: t('reviewsPage.poor'), color: 'bg-red-500', textColor: 'text-red-700', bgLight: 'bg-red-50' };
  };

  const openReportModal = (reviewId: string) => {
    setReportingReviewId(reviewId);
    setShowReportModal(true);
    setReportReason('');
    setReportDetails('');
    setReportEmail('');
    setReportSubmitted(false);
  };

  const submitReport = async () => {
    if (!reportingReviewId || !reportReason) return;
    setReportSubmitting(true);

    await supabase.from('review_reports').insert({
      review_id: reportingReviewId,
      reason: reportReason,
      details: reportDetails.trim() || null,
      reporter_email: reportEmail.trim() || null,
    });

    setReportSubmitting(false);
    setReportSubmitted(true);
  };

  const closeReportModal = () => {
    setShowReportModal(false);
    setReportingReviewId(null);
    setReportReason('');
    setReportDetails('');
    setReportEmail('');
    setReportSubmitted(false);
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE);
  const startIndex = (currentPage - 1) * REVIEWS_PER_PAGE;
  const endIndex = startIndex + REVIEWS_PER_PAGE;
  const currentReviews = filteredReviews.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">{t('reviewsPage.loadingReviews')}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t('reviewsPage.title')} | NextBricks</title>
        <meta name="description" content={`${t('reviewsPage.basedOn')} ${stats.totalReviews} ${t('reviewsPage.reviewsCount')}. ${t('reviewsPage.averageRating')}: ${stats.averageRating.toFixed(1)}/5.`} />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">{t('reviewsPage.title')}</h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-6">
              {t('reviewsPage.subtitle')}
            </p>
            <button
              onClick={() => setShowAddReview(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              {t('reviewsPage.addReview')}
            </button>
          </div>

          {/* Satisfaction Score Widget */}
          <div className="bg-white rounded-2xl luxury-shadow p-6 md:p-8 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              {/* Satisfaction Score */}
              <div className="flex flex-col items-center text-center">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${getTrustGrade().bgLight} mb-3`}>
                  <Award className={`w-5 h-5 ${getTrustGrade().textColor}`} />
                  <span className={`font-bold ${getTrustGrade().textColor}`}>{getTrustGrade().label}</span>
                </div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-5xl font-black text-gray-900">{stats.averageRating.toFixed(1)}</span>
                  <div className="flex flex-col items-start">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-5 h-5 ${star <= Math.round(stats.averageRating) ? 'fill-emerald-500 text-emerald-500' : 'text-gray-300'}`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500 mt-1">{t('reviewsPage.trustScore')}</span>
                  </div>
                </div>
                <p className="text-gray-600">
                  {t('reviewsPage.basedOn')} <span className="font-bold text-gray-900">{stats.totalReviews.toLocaleString()}</span> {t('reviewsPage.reviewsCount')}
                </p>
              </div>

              {/* Satisfaction Meter */}
              <div className="flex flex-col items-center justify-center border-t md:border-t-0 md:border-l md:border-r border-gray-100 pt-6 md:pt-0 md:px-8">
                <div className="relative w-32 h-32 mb-3">
                  <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" stroke="#e5e7eb" strokeWidth="12" fill="none" />
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      stroke="url(#satisfactionGradient)"
                      strokeWidth="12"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${getSatisfactionPercentage() * 3.14} 314`}
                    />
                    <defs>
                      <linearGradient id="satisfactionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#059669" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-black text-gray-900">{getSatisfactionPercentage()}%</span>
                  </div>
                </div>
                <p className="text-sm font-semibold text-gray-700">{t('reviewsPage.customerSatisfaction')}</p>
                <p className="text-xs text-gray-500">{t('reviewsPage.highStarReviews')}</p>
              </div>

              {/* Certification Badges */}
              <div className="flex flex-col items-center justify-center border-t md:border-t-0 pt-6 md:pt-0">
                <p className="text-sm font-semibold text-gray-700 mb-4">{t('reviewsPage.verifiedSecure')}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col items-center p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center mb-2">
                      <Shield className="w-5 h-5 text-emerald-600" />
                    </div>
                    <span className="text-xs font-medium text-gray-700 text-center">{t('reviewsPage.sslSecured')}</span>
                  </div>
                  <div className="flex flex-col items-center p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                      <Lock className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="text-xs font-medium text-gray-700 text-center">{t('reviewsPage.safeCheckout')}</span>
                  </div>
                  <div className="flex flex-col items-center p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mb-2">
                      <CreditCard className="w-5 h-5 text-amber-600" />
                    </div>
                    <span className="text-xs font-medium text-gray-700 text-center">{t('reviewsPage.securePay')}</span>
                  </div>
                  <div className="flex flex-col items-center p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mb-2">
                      <Truck className="w-5 h-5 text-red-600" />
                    </div>
                    <span className="text-xs font-medium text-gray-700 text-center">{t('reviewsPage.fastDelivery')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Reviews Notice */}
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>{t('reviewsPage.verifiedReviewsNotice')}</span>
              </div>
            </div>
          </div>

          {showAddReview && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">
                    {submitted ? t('reviewsPage.thankYou') : t('reviewsPage.addReview')}
                  </h2>
                  <button
                    onClick={resetReviewForm}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                <div className="p-6">
                  {submitted ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check className="w-8 h-8 text-green-600" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{t('reviewsPage.reviewSubmitted')}</h3>
                      <p className="text-gray-600">{t('reviewsPage.reviewPending')}</p>
                      <button
                        onClick={resetReviewForm}
                        className="mt-6 px-6 py-2 bg-gray-900 text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors"
                      >
                        {t('reviewsPage.close')}
                      </button>
                    </div>
                  ) : !orderVerified ? (
                    <div className="space-y-4">
                      <p className="text-gray-600">{t('reviewsPage.enterOrderNumber')}</p>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          {t('reviewsPage.orderNumber')}
                        </label>
                        <input
                          type="text"
                          value={orderNumber}
                          onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                          placeholder="ORD-XXXX-XXXX"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-0 font-mono"
                        />
                      </div>
                      {orderError && (
                        <p className="text-red-600 text-sm">{orderError}</p>
                      )}
                      <button
                        onClick={verifyOrder}
                        disabled={!orderNumber.trim() || verifyingOrder}
                        className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {verifyingOrder ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            {t('reviewsPage.verifying')}
                          </>
                        ) : (
                          t('reviewsPage.verifyOrder')
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                        <Check className="w-5 h-5 text-green-600" />
                        <span className="text-green-800 font-medium">{t('reviewsPage.orderVerified')}: {orderNumber}</span>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          {t('reviewsPage.rating')}
                        </label>
                        <div className="flex items-center gap-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => setReviewRating(star)}
                              className="p-1 hover:scale-110 transition-transform"
                            >
                              <Star
                                className={`w-8 h-8 ${
                                  star <= reviewRating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          {t('reviewsPage.reviewTitle')}
                        </label>
                        <input
                          type="text"
                          value={reviewTitle}
                          onChange={(e) => setReviewTitle(e.target.value)}
                          placeholder={t('reviewsPage.titlePlaceholder')}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-0"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          {t('reviewsPage.yourReview')}
                        </label>
                        <textarea
                          value={reviewContent}
                          onChange={(e) => setReviewContent(e.target.value)}
                          placeholder={t('reviewsPage.reviewPlaceholder')}
                          rows={4}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-0 resize-none"
                        />
                      </div>

                      <button
                        onClick={submitReview}
                        disabled={!selectedProduct || !reviewTitle.trim() || !reviewContent.trim() || submitting}
                        className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            {t('reviewsPage.submitting')}
                          </>
                        ) : (
                          t('reviewsPage.submitReview')
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl luxury-shadow p-8 sticky top-24">
                <div className="text-center mb-6">
                  <div className="text-6xl font-black text-gray-900 mb-2">
                    {stats.averageRating.toFixed(1)}
                  </div>
                  <div className="flex justify-center mb-2">{renderStars(Math.round(stats.averageRating), 'lg')}</div>
                  <p className="text-gray-600 font-medium">
                    {t('reviewsPage.basedOn')} {stats.totalReviews.toLocaleString()} {t('reviewsPage.reviewsCount')}
                  </p>
                </div>

                <div className="space-y-3 mb-6">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    const count = stats.distribution[rating] || 0;
                    const percentage = getPercentage(count);

                    return (
                      <button
                        key={rating}
                        onClick={() => setFilterRating(filterRating === rating ? null : rating)}
                        className={`w-full flex items-center gap-3 p-2 rounded-lg transition-luxury ${
                          filterRating === rating ? 'bg-red-50 border-2 border-red-600' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-semibold text-gray-700">{rating}</span>
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        </div>
                        <div className="flex-1">
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500 transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-sm font-medium text-gray-600 min-w-[3rem] text-right">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="border-t pt-6">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-luxury"
                  >
                    <div className="flex items-center gap-2">
                      <Filter className="w-5 h-5 text-gray-700" />
                      <span className="font-semibold text-gray-900">{t('reviewsPage.sortBy')}</span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-600 transition-transform ${
                        showFilters ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showFilters && (
                    <div className="mt-3 space-y-2 animate-fade-in">
                      {[
                        { value: 'recent', label: t('reviewsPage.mostRecent') },
                        { value: 'helpful', label: t('reviewsPage.mostHelpful') },
                        { value: 'rating', label: t('reviewsPage.highestRating') },
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setSortBy(option.value as any)}
                          className={`w-full text-left px-4 py-2 rounded-lg transition-luxury ${
                            sortBy === option.value
                              ? 'bg-red-600 text-white font-semibold'
                              : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {filterRating && (
                  <button
                    onClick={() => setFilterRating(null)}
                    className="w-full mt-4 text-sm text-red-600 hover:text-red-700 font-semibold"
                  >
                    {t('reviewsPage.clearFilter')}
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-2">
              {filteredReviews.length === 0 ? (
                <div className="bg-white rounded-2xl luxury-shadow p-12 text-center">
                  <p className="text-gray-600">{t('reviewsPage.noReviewsFound')}</p>
                </div>
              ) : (
                <>
                  <div className="mb-6 text-sm text-gray-600">
                    {t('reviewsPage.showing')} {startIndex + 1}-{Math.min(endIndex, filteredReviews.length)} {t('reviewsPage.of')} {filteredReviews.length} {t('reviewsPage.reviewsCount')}
                  </div>

                  <div className="space-y-6 mb-8">
                    {currentReviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-white rounded-2xl luxury-shadow p-6 hover:luxury-shadow-lg transition-luxury"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {renderStars(review.rating)}
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">{review.title}</h3>
                        <p className="text-sm text-gray-600">
                          {t('reviewsPage.order')} <span className="font-mono font-semibold">{review.order_number}</span> •{' '}
                          {new Date(review.created_at).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>

                    <p className="text-gray-700 leading-relaxed mb-4 whitespace-pre-line">{review.content}</p>

                    {review.store_response && (
                      <div className="mb-4 p-4 bg-blue-50 border-l-4 border-blue-600 rounded-r-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-bold text-blue-900">NextBricks Team</span>
                          <span className="text-xs text-blue-600">
                            {new Date(review.store_response_at!).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <p className="text-sm text-blue-900 leading-relaxed whitespace-pre-line">{review.store_response}</p>
                      </div>
                    )}

                    {review.product && (
                      <div className="mb-4 pb-4 border-b border-gray-100">
                        <p className="text-sm text-gray-500">
                          {t('reviewsPage.product')}: <span className="font-semibold text-gray-700">{review.product.name}</span>
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => handleHelpful(review.id)}
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600 transition-luxury group"
                      >
                        <ThumbsUp className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        <span>
                          {t('reviewsPage.helpful')} ({review.helpful_count})
                        </span>
                      </button>
                      <button
                        onClick={() => openReportModal(review.id)}
                        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>Report</span>
                      </button>
                    </div>
                  </div>
                    ))}
                  </div>

                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-8">
                      <button
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="px-4 py-2 rounded-lg font-semibold bg-white luxury-shadow hover:luxury-shadow-lg transition-luxury disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-md"
                      >
                        {t('reviewsPage.previous')}
                      </button>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                          // Show first page, last page, current page, and pages around current
                          const showPage =
                            page === 1 ||
                            page === totalPages ||
                            (page >= currentPage - 2 && page <= currentPage + 2);

                          if (!showPage) {
                            // Show ellipsis
                            if (page === currentPage - 3 || page === currentPage + 3) {
                              return (
                                <span key={page} className="px-2 text-gray-400">
                                  ...
                                </span>
                              );
                            }
                            return null;
                          }

                          return (
                            <button
                              key={page}
                              onClick={() => goToPage(page)}
                              className={`min-w-[2.5rem] h-10 rounded-lg font-semibold transition-luxury ${
                                currentPage === page
                                  ? 'bg-red-600 text-white luxury-shadow'
                                  : 'bg-white text-gray-700 luxury-shadow hover:luxury-shadow-lg'
                              }`}
                            >
                              {page}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 rounded-lg font-semibold bg-white luxury-shadow hover:luxury-shadow-lg transition-luxury disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-md"
                      >
                        {t('reviewsPage.next')}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Report Review Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <Flag className="w-5 h-5 text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  {reportSubmitted ? 'Report Submitted' : 'Report Review'}
                </h2>
              </div>
              <button
                onClick={closeReportModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6">
              {reportSubmitted ? (
                <div className="text-center py-4">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Thank you for your report</h3>
                  <p className="text-gray-600 mb-6">Our team will review this report and take appropriate action if necessary.</p>
                  <button
                    onClick={closeReportModal}
                    className="px-6 py-2 bg-gray-900 text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-800">
                      Please only report reviews that violate our guidelines. False reports may be ignored.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Reason for report *
                    </label>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-0"
                    >
                      <option value="">Select a reason...</option>
                      <option value="fake">Suspected fake review</option>
                      <option value="inappropriate">Inappropriate content</option>
                      <option value="spam">Spam or advertisement</option>
                      <option value="wrong_product">Wrong product review</option>
                      <option value="personal_info">Contains personal information</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Additional details (optional)
                    </label>
                    <textarea
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Please provide any additional context..."
                      rows={3}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-0 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Your email (optional)
                    </label>
                    <input
                      type="email"
                      value={reportEmail}
                      onChange={(e) => setReportEmail(e.target.value)}
                      placeholder="For follow-up if needed"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-0"
                    />
                  </div>

                  <button
                    onClick={submitReport}
                    disabled={!reportReason || reportSubmitting}
                    className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {reportSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Report'
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
