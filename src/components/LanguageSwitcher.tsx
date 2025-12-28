import { useLanguage } from '../contexts/LanguageContext';
import { Globe } from 'lucide-react';

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="relative group">
      <button
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
        aria-label={t('aria.changeLanguage')}
      >
        <Globe className="w-5 h-5 text-gray-600" />
        <span className="text-sm font-medium text-gray-700 uppercase">{language}</span>
      </button>

      <div className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
        <button
          onClick={() => setLanguage('en')}
          className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 transition-colors rounded-t-lg ${
            language === 'en' ? 'bg-red-50 text-red-600 font-semibold' : 'text-gray-700'
          }`}
        >
          English
        </button>
        <button
          onClick={() => setLanguage('de')}
          className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
            language === 'de' ? 'bg-red-50 text-red-600 font-semibold' : 'text-gray-700'
          }`}
        >
          Deutsch
        </button>
        <button
          onClick={() => setLanguage('fr')}
          className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
            language === 'fr' ? 'bg-red-50 text-red-600 font-semibold' : 'text-gray-700'
          }`}
        >
          Francais
        </button>
        <button
          onClick={() => setLanguage('es')}
          className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
            language === 'es' ? 'bg-red-50 text-red-600 font-semibold' : 'text-gray-700'
          }`}
        >
          Espanol
        </button>
        <button
          onClick={() => setLanguage('nl')}
          className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 transition-colors rounded-b-lg ${
            language === 'nl' ? 'bg-red-50 text-red-600 font-semibold' : 'text-gray-700'
          }`}
        >
          Nederlands
        </button>
      </div>
    </div>
  );
}
