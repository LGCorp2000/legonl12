import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FreeShippingProgress } from './FreeShippingProgress';

interface MiniCartProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MiniCart({ isOpen, onClose }: MiniCartProps) {
  const { items, removeFromCart, totalPrice, totalItems } = useCart();
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div
      className="absolute top-full right-0 mt-2 w-96 bg-white rounded-2xl luxury-shadow-xl border border-gray-100 overflow-hidden z-50 animate-scale-in origin-top-right"
      onMouseLeave={onClose}
    >
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <ShoppingBag className="w-4 h-4" />
          <span className="font-semibold text-sm">
            {t('cart.title') || 'Shopping Cart'} ({totalItems})
          </span>
        </div>
        <Link
          to="/cart"
          onClick={onClose}
          className="text-xs text-gray-300 hover:text-white transition-colors flex items-center gap-1"
        >
          {t('cart.viewAll') || 'View all'}
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 text-sm mb-4">{t('cart.empty') || 'Your cart is empty'}</p>
          <Link
            to="/products"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-red-600 hover:text-red-700 font-medium text-sm transition-colors"
          >
            {t('cart.startShopping') || 'Start shopping'}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          <div className="max-h-72 overflow-y-auto p-3 space-y-2">
            {items.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors group"
              >
                <Link
                  to={`/product/${item.id}`}
                  onClick={onClose}
                  className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.id}`}
                    onClick={onClose}
                    className="text-sm font-medium text-gray-900 hover:text-red-600 transition-colors line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                    <p className="text-sm font-bold text-red-600">
                      {'\u20AC'}{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {items.length > 4 && (
              <p className="text-center text-sm text-gray-500 py-2">
                +{items.length - 4} more items
              </p>
            )}
          </div>

          <div className="border-t border-gray-100 p-4 space-y-4 bg-gray-50">
            <FreeShippingProgress currentTotal={totalPrice} compact />

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{t('cart.subtotal') || 'Subtotal'}</span>
              <span className="text-lg font-bold text-gray-900">{'\u20AC'}{totalPrice.toFixed(2)}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/cart"
                onClick={onClose}
                className="px-4 py-2.5 text-center text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
              >
                {t('cart.viewCart') || 'View Cart'}
              </Link>
              <Link
                to="/checkout"
                onClick={onClose}
                className="px-4 py-2.5 text-center text-sm font-semibold text-white bg-gradient-to-r from-red-600 to-red-700 rounded-xl hover:shadow-lg transition-all"
              >
                {t('cart.checkout') || 'Checkout'}
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
