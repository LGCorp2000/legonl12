import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Product, Theme } from '../types';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { ShoppingCart, ArrowLeft, Package, Users, Calendar, ZoomIn, Heart, Edit, Minus, Plus } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { addToRecentlyViewed } from '../components/RecentlyViewed';
import { ProductDetailSkeleton } from '../components/SkeletonLoader';
import { useSwipe } from '../hooks/useSwipe';
import { analytics } from '../lib/analytics';
import { useAuth } from '../contexts/AuthContext';
import { trackProductView, getFrequentlyBoughtTogether } from '../lib/recommendations';
import { BundleSection } from '../components/BundleSection';
import { triggerHaptic } from '../lib/haptics';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslatedProduct } from '../lib/productTranslation';

export function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user, isAdmin } = useAuth();
  const { success } = useToast();
  const { language, t } = useLanguage();
  const [product, setProduct] = useState<Product | null>(null);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [frequentlyBought, setFrequentlyBought] = useState<Product[]>([]);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const viewStartTime = useRef<number>(Date.now());
  const addToCartRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (addToCartRef.current) {
        const rect = addToCartRef.current.getBoundingClientRect();
        setShowStickyBar(rect.bottom < 0);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const swipeHandlers = useSwipe({
    onSwipeLeft: () => {
      if (product && selectedImage < product.images.length - 1) {
        setSelectedImage(selectedImage + 1);
      }
    },
    onSwipeRight: () => {
      if (selectedImage > 0) {
        setSelectedImage(selectedImage - 1);
      }
    }
  });

  useEffect(() => {
    if (id) {
      loadProduct(id);
      viewStartTime.current = Date.now();
    }

    return () => {
      if (id && product) {
        const durationSeconds = Math.floor((Date.now() - viewStartTime.current) / 1000);
        trackProductView(id, product.theme_id, product.age_range_id, durationSeconds);
      }
    };
  }, [id]);

  const loadProduct = async (productId: string) => {
    const { data: productData } = await supabase
      .from('products')
      .select(`
        *,
        age_ranges (
          label,
          min_age
        )
      `)
      .eq('id', productId)
      .maybeSingle();

    if (productData) {
      setProduct(productData);
      addToRecentlyViewed(productData);
      analytics.trackProductView(productId, user?.id);
      const { data: themeData } = await supabase
        .from('themes')
        .select('*')
        .eq('id', productData.theme_id)
        .maybeSingle();
      setTheme(themeData);

      const recommendations = await getFrequentlyBoughtTogether(productId, 3);
      setFrequentlyBought(recommendations);
    }
    setLoading(false);
  };

  const isOutOfStock = !product?.stock_quantity || product.stock_quantity <= 0;

  const handleAddToCart = () => {
    if (!product || isOutOfStock) return;
    const translatedProduct = getTranslatedProduct(product, language);
    triggerHaptic('success');
    analytics.trackAddToCart(product.id, quantity, product.price);
    for (let i = 0; i < quantity; i++) {
      addToCart({
        id: product.id,
        sku: product.sku,
        name: translatedProduct.name,
        price: product.price,
        image: product.images[0] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg',
      });
    }
    success(`${quantity} ${quantity === 1 ? 'item' : 'items'} added to cart!`);
    navigate('/cart');
  };

  const handleWishlist = () => {
    const newState = !isWishlisted;
    setIsWishlisted(newState);
    if (product) {
      const translatedProduct = getTranslatedProduct(product, language);
      if (newState) {
        success(`${translatedProduct.name} added to wishlist!`);
      } else {
        success('Removed from wishlist');
      }
    }
  };

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Product not found</h2>
          <button onClick={() => navigate('/products')} className="text-red-600 hover:text-red-700">
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  const translatedProduct = getTranslatedProduct(product, language);

  const structuredData = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": translatedProduct.name,
    "image": translatedProduct.images,
    "description": translatedProduct.description,
    "sku": product.sku,
    "brand": {
      "@type": "Brand",
      "name": "LEGO"
    },
    "offers": {
      "@type": "Offer",
      "url": window.location.href,
      "priceCurrency": "EUR",
      "price": product.price.toFixed(2),
      "availability": isOutOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      "itemCondition": "https://schema.org/NewCondition"
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: 'Products', path: '/products', icon: 'products' },
            ...(theme ? [{ label: theme.name, path: `/products?themes=${theme.id}`, icon: 'theme' }] : []),
            { label: translatedProduct.name, icon: 'product' }
          ]}
        />

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            <div>
              <div
                className="relative aspect-square bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl overflow-hidden mb-4 group/image cursor-zoom-in"
                onClick={() => setIsZoomed(!isZoomed)}
                {...swipeHandlers}
              >
                <img
                  src={product.images[selectedImage] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg'}
                  alt={translatedProduct.name}
                  className={`w-full h-full object-cover transition-transform duration-300 ${isZoomed ? 'scale-150' : 'group-hover/image:scale-105'}`}
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-full opacity-0 group-hover/image:opacity-100 transition-opacity">
                  <ZoomIn className="w-5 h-5 text-gray-700" />
                </div>
              </div>
              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square bg-gray-100 rounded-xl overflow-hidden border-2 transition-all hover:scale-105 ${
                        selectedImage === index ? 'border-red-600 shadow-lg' : 'border-gray-200 hover:border-red-300'
                      }`}
                    >
                      <img src={image} alt={`${translatedProduct.name} ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  {theme && (
                    <div className="inline-block bg-gradient-to-r from-[#0055BF] to-[#004399] text-white text-sm font-bold px-4 py-2 rounded-full mb-4 shadow-lg">
                      {theme.name}
                    </div>
                  )}
                  <h1 className="hero-text text-3xl md:text-4xl lg:text-5xl text-gray-900 mb-4 leading-tight tracking-tight">{translatedProduct.name}</h1>
                </div>
                <div className="flex items-center space-x-2">
                  {isAdmin && (
                    <button
                      onClick={() => navigate(`/admin/products/edit/${product.id}`)}
                      className="p-3 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-lg hover:scale-105"
                      title="Edit Product"
                    >
                      <Edit className="w-6 h-6" />
                    </button>
                  )}
                  <button
                    onClick={handleWishlist}
                    className={`p-3 rounded-full transition-all ${isWishlisted ? 'bg-red-600 text-white scale-110' : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600'}`}
                  >
                    <Heart className={`w-6 h-6 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
              <p className="text-gray-600 mb-6 leading-relaxed">{translatedProduct.description}</p>

              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 mb-6 shadow-inner">
                <div className="grid grid-cols-2 gap-4">
                  {product.piece_count > 0 && (
                    <div className="flex items-center space-x-3">
                      <Package className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Pieces</p>
                        <p className="font-semibold">{product.piece_count}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Age Range</p>
                      <p className="font-semibold">
                        {(product as any).age_ranges?.label || `${(product as any).age_ranges?.min_age || ''}+ years`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">SKU</p>
                      <p className="font-semibold">{product.sku}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                {isOutOfStock && (
                  <div className="mb-4">
                    <span className="inline-block bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider">
                      {t('products.outOfStock') || 'Out of Stock'}
                    </span>
                  </div>
                )}
                <div className="flex items-center flex-wrap gap-3 mb-4">
                  {product.discount_percentage && product.discount_percentage > 0 && product.original_price ? (
                    <>
                      <p className="text-2xl text-gray-400 line-through">€{product.original_price.toFixed(2)}</p>
                      <p className="text-5xl font-black text-gradient">€{product.price.toFixed(2)}</p>
                      <div className="relative flex items-center gap-2 bg-gradient-to-br from-amber-50 via-yellow-50 to-amber-50 px-4 py-2 rounded-full shadow-md border border-amber-200/80 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-100/50 to-transparent animate-shimmer"></div>
                        <svg className="relative w-4 h-4 text-amber-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
                        <span className="relative text-base font-bold text-amber-700 tracking-wide">-{product.discount_percentage}%</span>
                        <svg className="relative w-4 h-4 text-amber-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
                      </div>
                    </>
                  ) : (
                    <p className="text-5xl font-black text-gradient">€{product.price.toFixed(2)}</p>
                  )}
                </div>
                <div className="flex items-center space-x-4 mb-4">
                  <label className="text-sm font-medium text-gray-700">Quantity:</label>
                  <div className={`flex items-center border-2 rounded-xl overflow-hidden ${isOutOfStock ? 'border-gray-200 opacity-50' : 'border-gray-300'}`}>
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={isOutOfStock}
                      className={`px-5 py-3 font-bold text-lg transition-colors ${isOutOfStock ? 'cursor-not-allowed' : 'hover:bg-gray-100'}`}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      disabled={isOutOfStock}
                      className={`w-20 text-center border-x-2 border-gray-300 py-3 focus:outline-none font-bold ${isOutOfStock ? 'cursor-not-allowed bg-gray-50' : ''}`}
                      min="1"
                    />
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      disabled={isOutOfStock}
                      className={`px-5 py-3 font-bold text-lg transition-colors ${isOutOfStock ? 'cursor-not-allowed' : 'hover:bg-gray-100'}`}
                    >
                      +
                    </button>
                  </div>
                </div>
                <button
                  ref={addToCartRef}
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`w-full py-4 px-6 rounded-xl font-bold transition-all flex items-center justify-center space-x-3 uppercase text-sm tracking-widest ${
                    isOutOfStock
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-[#D01012] to-[#B00010] text-white hover:shadow-2xl hover:scale-[1.02] btn-premium'
                  }`}
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span className="font-display">{isOutOfStock ? (t('products.outOfStock') || 'Out of Stock') : t('productDetail.addToCart')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {frequentlyBought.length > 0 && (
          <div className="mt-8">
            <BundleSection
              currentProduct={product}
              recommendations={frequentlyBought}
            />
          </div>
        )}
      </div>

      {showStickyBar && product && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-2xl z-50 transform transition-transform duration-300 lg:hidden safe-area-bottom">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="flex items-center gap-3">
              <img
                src={product.images[0] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg'}
                alt={translatedProduct.name}
                className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate">{translatedProduct.name}</p>
                {isOutOfStock ? (
                  <p className="text-gray-500 font-semibold text-xs">{t('products.outOfStock') || 'Out of Stock'}</p>
                ) : (
                  <p className="text-red-600 font-bold">€{product.price.toFixed(2)}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className={`flex items-center bg-gray-100 rounded-lg ${isOutOfStock ? 'opacity-50' : ''}`}>
                  <button
                    onClick={() => {
                      triggerHaptic('light');
                      setQuantity(Math.max(1, quantity - 1));
                    }}
                    disabled={isOutOfStock}
                    className={`p-2 rounded-l-lg transition-colors ${isOutOfStock ? 'cursor-not-allowed' : 'hover:bg-gray-200'}`}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 font-semibold text-sm">{quantity}</span>
                  <button
                    onClick={() => {
                      triggerHaptic('light');
                      setQuantity(quantity + 1);
                    }}
                    disabled={isOutOfStock}
                    className={`p-2 rounded-r-lg transition-colors ${isOutOfStock ? 'cursor-not-allowed' : 'hover:bg-gray-200'}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all ${
                    isOutOfStock
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-red-600 to-red-700 text-white hover:shadow-lg active:scale-95'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span className="hidden sm:inline">{isOutOfStock ? t('products.outOfStock') || 'Out of Stock' : (language === 'nl' ? 'Toevoegen' : language === 'de' ? 'Hinzufugen' : 'Add')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
