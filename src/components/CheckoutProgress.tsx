import { ShoppingCart, Building2, CheckCircle, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface CheckoutProgressProps {
  currentStep: 'cart' | 'checkout' | 'complete';
}

export function CheckoutProgress({ currentStep }: CheckoutProgressProps) {
  const { t } = useLanguage();
  const [animatedStep, setAnimatedStep] = useState(-1);
  const [showConfetti, setShowConfetti] = useState(false);

  const steps = [
    { id: 'cart', label: t('checkoutProgress.cart'), icon: ShoppingCart, description: t('checkoutProgress.cartDesc') },
    { id: 'checkout', label: t('checkoutProgress.checkout'), icon: Building2, description: t('checkoutProgress.checkoutDesc') },
    { id: 'complete', label: t('checkoutProgress.complete'), icon: CheckCircle, description: t('checkoutProgress.completeDesc') },
  ];

  const stepIndex = steps.findIndex(s => s.id === currentStep);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedStep(stepIndex);
    }, 100);

    if (currentStep === 'complete') {
      setShowConfetti(true);
      const confettiTimer = setTimeout(() => setShowConfetti(false), 3000);
      return () => {
        clearTimeout(timer);
        clearTimeout(confettiTimer);
      };
    }

    return () => clearTimeout(timer);
  }, [stepIndex, currentStep]);

  return (
    <div className="mb-10 relative">
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                backgroundColor: ['#dc2626', '#22c55e', '#eab308', '#3b82f6'][Math.floor(Math.random() * 4)],
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${1 + Math.random()}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-center max-w-3xl mx-auto relative">
        <div className="absolute top-6 left-[12%] right-[12%] h-1 bg-gray-200 rounded-full -z-10">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${(animatedStep / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>

        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === stepIndex;
          const isCompleted = index < stepIndex;
          const isPending = index > stepIndex;

          return (
            <div key={step.id} className="flex-1 flex flex-col items-center relative">
              <div
                className={`
                  relative w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center
                  transition-all duration-500 ease-out transform
                  ${isActive
                    ? 'bg-gradient-to-br from-red-500 to-red-700 text-white shadow-lg shadow-red-200 scale-110'
                    : isCompleted
                    ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg shadow-green-200'
                    : 'bg-gray-100 text-gray-400 border-2 border-gray-200'
                  }
                `}
                style={{
                  animationDelay: `${index * 150}ms`,
                }}
              >
                {isCompleted && (
                  <div className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-20" />
                )}
                {isActive && (
                  <div className="absolute inset-0 rounded-full bg-red-400 animate-pulse opacity-30" />
                )}

                <Icon
                  className={`
                    w-5 h-5 md:w-6 md:h-6 relative z-10 transition-transform duration-300
                    ${isActive ? 'animate-bounce-subtle' : ''}
                    ${isCompleted ? 'animate-scale-in' : ''}
                  `}
                />

                {isCompleted && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-scale-in">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>

              <div className="mt-3 text-center">
                <span
                  className={`
                    block text-sm font-bold transition-colors duration-300
                    ${isActive ? 'text-red-600' : isCompleted ? 'text-green-600' : 'text-gray-400'}
                  `}
                >
                  {step.label}
                </span>
                <span
                  className={`
                    text-xs mt-0.5 hidden sm:block transition-colors duration-300
                    ${isActive ? 'text-red-400' : isCompleted ? 'text-green-400' : 'text-gray-300'}
                  `}
                >
                  {step.description}
                </span>
              </div>

              {isActive && (
                <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2">
                  <Truck className="w-4 h-4 text-red-500 animate-bounce-horizontal" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes confetti {
          0% {
            transform: translateY(-10px) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100px) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-confetti {
          animation: confetti 1.5s ease-out forwards;
        }
        @keyframes bounce-subtle {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-3px);
          }
        }
        .animate-bounce-subtle {
          animation: bounce-subtle 1s ease-in-out infinite;
        }
        @keyframes bounce-horizontal {
          0%, 100% {
            transform: translateX(-2px);
          }
          50% {
            transform: translateX(2px);
          }
        }
        .animate-bounce-horizontal {
          animation: bounce-horizontal 0.5s ease-in-out infinite;
        }
        @keyframes scale-in {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          50% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-scale-in {
          animation: scale-in 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
