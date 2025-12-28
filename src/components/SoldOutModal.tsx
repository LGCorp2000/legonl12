import { useEffect, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function SoldOutModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const hasSeenModal = sessionStorage.getItem('soldOutModalSeen');
    if (!hasSeenModal) {
      setIsOpen(true);
      sessionStorage.setItem('soldOutModalSeen', 'true');
    }
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />

      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-scale-in">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
            <AlertTriangle className="w-10 h-10 text-red-600" />
          </div>

          <h2 className="text-3xl font-black text-gray-900 mb-4">
            {t('soldOut.title')}
          </h2>

          <p className="text-lg text-gray-600 mb-6 leading-relaxed">
            {t('soldOut.message')}
          </p>

          <button
            onClick={() => setIsOpen(false)}
            className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-4 px-6 rounded-xl font-bold hover:shadow-lg transition-all hover:scale-[1.02] uppercase tracking-wider"
          >
            {t('soldOut.closeButton')}
          </button>
        </div>
      </div>
    </div>
  );
}
