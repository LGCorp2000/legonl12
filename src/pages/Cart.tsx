import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CheckoutProgress } from '../components/CheckoutProgress';
import { EmptyState } from '../components/EmptyState';
import { SwipeableCartItem } from '../components/SwipeableCartItem';
import { FreeShippingProgress } from '../components/FreeShippingProgress';

export function Cart() {
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const { t } = useLanguage();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-16 px-4">
        <div className="max-w-2xl w-full">
          <EmptyState type="cart" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CheckoutProgress currentStep="cart" />
        <h1 className="text-4xl font-bold text-gray-900 mb-8">{t('cart.title')}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl luxury-shadow overflow-hidden">
              {items.map((item) => (
                <SwipeableCartItem
                  key={item.id}
                  item={item}
                  onRemove={removeFromCart}
                  onUpdateQuantity={updateQuantity}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl luxury-shadow p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6">{t('cart.subtotal')}</h2>
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>{t('cart.subtotal')} ({totalItems})</span>
                  <span>€{totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>{t('cart.shipping')}</span>
                  <span>{totalPrice >= 50 ? t('cart.freeShipping') : '€4.99'}</span>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>{t('cart.total')}</span>
                    <span>€{(totalPrice + (totalPrice >= 50 ? 0 : 4.99)).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <FreeShippingProgress currentTotal={totalPrice} />
              </div>

              <Link
                to="/checkout"
                className="block w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-3 px-6 rounded-xl font-semibold text-center hover:shadow-2xl transition-luxury hover:scale-105 luxury-shadow"
              >
                {t('cart.checkout')}
              </Link>

              <Link
                to="/products"
                className="block w-full text-center text-gray-600 hover:text-gray-900 mt-4 font-medium transition-luxury"
              >
                {t('cart.continueShopping')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
