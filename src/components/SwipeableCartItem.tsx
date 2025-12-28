import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ChevronLeft } from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';

interface CartItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface SwipeableCartItemProps {
  item: CartItem;
  onRemove: (id: string) => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
}

export function SwipeableCartItem({ item, onRemove, onUpdateQuantity }: SwipeableCartItemProps) {
  const [translateX, setTranslateX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showDeleteHint, setShowDeleteHint] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const currentX = useRef(0);

  const DELETE_THRESHOLD = -80;
  const MAX_DRAG = -120;

  useEffect(() => {
    const showHint = !localStorage.getItem('swipeHintShown');
    if (showHint) {
      setShowDeleteHint(true);
      const timer = setTimeout(() => {
        setShowDeleteHint(false);
        localStorage.setItem('swipeHintShown', 'true');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    currentX.current = e.touches[0].clientX;
    const diff = currentX.current - startX.current;
    const newTranslate = Math.max(MAX_DRAG, Math.min(0, diff));
    setTranslateX(newTranslate);

    if (newTranslate <= DELETE_THRESHOLD && translateX > DELETE_THRESHOLD) {
      triggerHaptic('medium');
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (translateX <= DELETE_THRESHOLD) {
      triggerHaptic('success');
      setTranslateX(-300);
      setTimeout(() => {
        onRemove(item.id);
      }, 200);
    } else {
      setTranslateX(0);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    startX.current = e.clientX;
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    currentX.current = e.clientX;
    const diff = currentX.current - startX.current;
    const newTranslate = Math.max(MAX_DRAG, Math.min(0, diff));
    setTranslateX(newTranslate);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (translateX <= DELETE_THRESHOLD) {
      triggerHaptic('success');
      setTranslateX(-300);
      setTimeout(() => {
        onRemove(item.id);
      }, 200);
    } else {
      setTranslateX(0);
    }
  };

  const handleMouseLeave = () => {
    if (isDragging) {
      setIsDragging(false);
      setTranslateX(0);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden border-b border-gray-100 last:border-0"
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="absolute inset-y-0 right-0 flex items-center justify-end bg-gradient-to-l from-red-600 to-red-500 px-6"
        style={{ width: Math.abs(translateX) + 60 }}
      >
        <div className="flex flex-col items-center text-white">
          <Trash2 className={`w-6 h-6 ${translateX <= DELETE_THRESHOLD ? 'scale-125' : ''} transition-transform`} />
          <span className="text-xs mt-1 font-medium">Delete</span>
        </div>
      </div>

      <div
        className={`flex items-center gap-4 p-6 bg-white ${isDragging ? '' : 'transition-transform duration-200'}`}
        style={{ transform: `translateX(${translateX}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {showDeleteHint && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center text-gray-400 text-xs animate-swipe-hint pointer-events-none">
            <ChevronLeft className="w-4 h-4" />
            <span>Swipe to delete</span>
          </div>
        )}
        <img
          src={item.image}
          alt={item.name}
          className="w-24 h-24 object-cover rounded-lg bg-gray-100 flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <Link
            to={`/product/${item.id}`}
            className="font-semibold text-gray-900 hover:text-red-600 transition-luxury block truncate"
          >
            {item.name}
          </Link>
          <p className="text-sm text-gray-500 mt-1">SKU: {item.sku}</p>
          <p className="text-lg font-bold text-red-600 mt-2">€{item.price.toFixed(2)}</p>
        </div>
        <div className="flex items-center space-x-2 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic('light');
              onUpdateQuantity(item.id, item.quantity - 1);
            }}
            className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg transition-luxury"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-8 text-center font-semibold">{item.quantity}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic('light');
              onUpdateQuantity(item.id, item.quantity + 1);
            }}
            className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg transition-luxury"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            triggerHaptic('medium');
            onRemove(item.id);
          }}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-luxury flex-shrink-0 hidden sm:block"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
