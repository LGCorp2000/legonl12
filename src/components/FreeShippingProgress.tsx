import { Truck, Gift, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface FreeShippingProgressProps {
  currentTotal: number;
  threshold?: number;
  compact?: boolean;
}

export function FreeShippingProgress({ currentTotal, threshold = 50, compact = false }: FreeShippingProgressProps) {
  const { t, language } = useLanguage();
  const progress = Math.min((currentTotal / threshold) * 100, 100);
  const remaining = Math.max(threshold - currentTotal, 0);
  const qualified = currentTotal >= threshold;

  const freeShippingUnlockedText = language === 'nl' ? 'Gratis verzending ontgrendeld!' : 'Free shipping unlocked!';
  const awayFromFreeShippingText = language === 'nl' ? 'van gratis verzending' : 'away from free shipping';
  const freeShippingText = language === 'nl' ? 'Gratis verzending!' : 'Free shipping!';

  if (compact) {
    return (
      <div className="w-full">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Truck className={`w-3.5 h-3.5 ${qualified ? 'text-green-600' : 'text-gray-500'}`} />
            <span className="text-xs font-medium text-gray-600">
              {qualified ? freeShippingText : `${'\u20AC'}${remaining.toFixed(2)} more`}
            </span>
          </div>
          {qualified && <Check className="w-3.5 h-3.5 text-green-600" />}
        </div>
        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${
              qualified
                ? 'bg-gradient-to-r from-green-500 to-green-600'
                : 'bg-gradient-to-r from-red-500 to-red-600'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-gray-50 to-white rounded-xl p-4 border border-gray-100">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
          qualified
            ? 'bg-green-100 text-green-600'
            : 'bg-red-50 text-red-600'
        }`}>
          {qualified ? (
            <Gift className="w-5 h-5 animate-bounce-subtle" />
          ) : (
            <Truck className="w-5 h-5" />
          )}
        </div>
        <div className="flex-1">
          {qualified ? (
            <p className="text-sm font-semibold text-green-700">
              {freeShippingUnlockedText}
            </p>
          ) : (
            <p className="text-sm text-gray-700">
              <span className="font-semibold text-red-600">{'\u20AC'}{remaining.toFixed(2)}</span>
              {' '}{awayFromFreeShippingText}
            </p>
          )}
        </div>
      </div>

      <div className="relative">
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden ${
              qualified
                ? 'bg-gradient-to-r from-green-400 via-green-500 to-green-600'
                : 'bg-gradient-to-r from-red-400 via-red-500 to-red-600'
            }`}
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 animate-shimmer" />
          </div>
        </div>

        <div className="flex justify-between mt-2">
          <span className="text-xs text-gray-500">{'\u20AC'}0</span>
          <div className="flex items-center gap-1">
            <Truck className="w-3 h-3 text-gray-400" />
            <span className="text-xs font-medium text-gray-600">{'\u20AC'}{threshold}</span>
          </div>
        </div>

        {qualified && (
          <div className="absolute -top-1 right-0 flex items-center gap-1 bg-green-600 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-scale-in">
            <Check className="w-3 h-3" />
            <span>FREE</span>
          </div>
        )}
      </div>
    </div>
  );
}
