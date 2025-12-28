import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Plus, Check, Package, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { useLanguage } from '../contexts/LanguageContext';
import { triggerHaptic } from '../lib/haptics';
import { getTranslatedProductName } from '../lib/productTranslation';

interface BundleSectionProps {
  currentProduct: Product;
  recommendations: Product[];
}

export function BundleSection({ currentProduct, recommendations }: BundleSectionProps) {
  const { addToCart } = useCart();
  const { success } = useToast();
  const { language, t } = useLanguage();
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(
    new Set([currentProduct.id, ...recommendations.slice(0, 2).map(p => p.id)])
  );
  const [addingAll, setAddingAll] = useState(false);

  if (recommendations.length === 0) return null;

  const allProducts = [currentProduct, ...recommendations];
  const selectedList = allProducts.filter(p => selectedProducts.has(p.id));
  const totalPrice = selectedList.reduce((sum, p) => sum + p.price, 0);
  const bundleDiscount = selectedList.length >= 3 ? 0.05 : 0;
  const discountedTotal = totalPrice * (1 - bundleDiscount);

  const toggleProduct = (productId: string) => {
    const newSet = new Set(selectedProducts);
    if (productId === currentProduct.id) return;
    if (newSet.has(productId)) {
      newSet.delete(productId);
    } else {
      newSet.add(productId);
    }
    setSelectedProducts(newSet);
  };

  const handleAddBundle = () => {
    setAddingAll(true);
    triggerHaptic('success');

    selectedList.forEach(product => {
      const displayName = getTranslatedProductName(product, language);
      addToCart({
        id: product.id,
        sku: product.sku,
        name: displayName,
        price: product.price,
        image: product.images[0] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg',
      });
    });

    success(`${selectedList.length} items added to cart!`);

    setTimeout(() => setAddingAll(false), 1500);
  };

  return (
    <section className="bg-gradient-to-br from-gray-50 to-white rounded-2xl luxury-shadow-lg p-6 lg:p-8 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg">
          <Package className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-gray-900">
            {t('bundle.title') || 'Complete Your Collection'}
          </h2>
          <p className="text-gray-600 text-sm">
            {t('bundle.subtitle') || 'Customers who bought this also bought'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6">
        <div className="flex flex-wrap items-center gap-3">
          {allProducts.slice(0, 4).map((product, index) => {
            const isSelected = selectedProducts.has(product.id);
            const isCurrent = product.id === currentProduct.id;
            const displayName = getTranslatedProductName(product, language);

            return (
              <div key={product.id} className="flex items-center">
                {index > 0 && (
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mr-3">
                    <Plus className="w-4 h-4 text-gray-400" />
                  </div>
                )}
                <button
                  onClick={() => toggleProduct(product.id)}
                  disabled={isCurrent}
                  className={`relative flex flex-col items-center p-3 rounded-xl border-2 transition-all duration-300 ${
                    isSelected
                      ? 'border-red-500 bg-red-50 shadow-lg scale-105'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                  } ${isCurrent ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  {isSelected && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-600 rounded-full flex items-center justify-center shadow-md z-10">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                  {isCurrent && (
                    <div className="absolute -top-2 -left-2 px-2 py-0.5 bg-gradient-to-r from-red-600 to-red-700 text-white text-[10px] font-bold rounded-full shadow-md z-10">
                      CURRENT
                    </div>
                  )}
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 mb-2">
                    <img
                      src={product.images[0] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg'}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-medium text-gray-900 text-center line-clamp-2 w-24">
                    {displayName}
                  </p>
                  <p className="text-sm font-bold text-red-600 mt-1">
                    €{product.price.toFixed(2)}
                  </p>
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col justify-center items-center lg:items-end lg:border-l lg:pl-6 border-gray-200">
          <div className="text-center lg:text-right mb-4">
            {bundleDiscount > 0 && (
              <div className="flex items-center gap-2 justify-center lg:justify-end mb-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-semibold text-amber-600">
                  {t('bundle.discount') || '5% Bundle Discount!'}
                </span>
              </div>
            )}
            <p className="text-sm text-gray-500 mb-1">
              {t('bundle.totalFor') || 'Total for'} {selectedList.length} {t('bundle.items') || 'items'}
            </p>
            {bundleDiscount > 0 && (
              <p className="text-lg text-gray-400 line-through">
                €{totalPrice.toFixed(2)}
              </p>
            )}
            <p className="text-3xl font-black text-gray-900">
              €{discountedTotal.toFixed(2)}
            </p>
          </div>

          <button
            onClick={handleAddBundle}
            disabled={addingAll || selectedList.length === 0}
            className={`w-full lg:w-auto px-8 py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all duration-300 ${
              addingAll
                ? 'bg-green-600 scale-105'
                : 'bg-gradient-to-r from-red-600 to-red-700 hover:shadow-2xl hover:scale-105'
            } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
          >
            {addingAll ? (
              <>
                <Check className="w-5 h-5 animate-bounce" />
                <span>{t('bundle.added') || 'Added to Cart!'}</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-5 h-5" />
                <span>{t('bundle.addAll') || 'Add Bundle to Cart'}</span>
              </>
            )}
          </button>

          <p className="text-xs text-gray-500 mt-2 text-center lg:text-right">
            {t('bundle.freeShipping') || 'Free shipping on orders over €50'}
          </p>
        </div>
      </div>
    </section>
  );
}
