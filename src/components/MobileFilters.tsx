import { useState, useMemo } from 'react';
import { Theme, AgeRange } from '../types';
import { X, Check, Search } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { triggerHaptic } from '../lib/haptics';

interface MobileFiltersProps {
  isOpen: boolean;
  onClose: () => void;
  themes: Theme[];
  ageRanges: AgeRange[];
  selectedThemes: string[];
  selectedAges: string[];
  selectedPriceRange: number | null;
  themeCounts: Record<string, number>;
  ageCounts: Record<string, number>;
  onThemeToggle: (themeId: string) => void;
  onAgeToggle: (ageId: string) => void;
  onPriceChange: (index: number | null) => void;
  onClearAll: () => void;
  onApply: () => void;
  resultCount: number;
}

const PRICE_RANGES = [
  { label: 'Under €25', label_nl: 'Onder €25', label_de: 'Unter €25', min: 0, max: 25 },
  { label: '€25 - €50', label_nl: '€25 - €50', label_de: '€25 - €50', min: 25, max: 50 },
  { label: '€50 - €100', label_nl: '€50 - €100', label_de: '€50 - €100', min: 50, max: 100 },
  { label: '€100 - €200', label_nl: '€100 - €200', label_de: '€100 - €200', min: 100, max: 200 },
  { label: 'Over €200', label_nl: 'Boven €200', label_de: 'Über €200', min: 200, max: 9999 },
];

type TabType = 'theme' | 'age' | 'price';

export function MobileFilters({
  isOpen,
  onClose,
  themes,
  ageRanges,
  selectedThemes,
  selectedAges,
  selectedPriceRange,
  themeCounts,
  ageCounts,
  onThemeToggle,
  onAgeToggle,
  onPriceChange,
  onClearAll,
  onApply,
  resultCount,
}: MobileFiltersProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('theme');
  const [themeSearch, setThemeSearch] = useState('');

  const activeCount = selectedThemes.length + selectedAges.length + (selectedPriceRange !== null ? 1 : 0);

  const filteredThemes = useMemo(() => {
    const available = themes.filter(theme => (themeCounts[theme.id] || 0) > 0);
    if (!themeSearch.trim()) return available;
    return available.filter(theme =>
      theme.name.toLowerCase().includes(themeSearch.toLowerCase())
    );
  }, [themes, themeCounts, themeSearch]);

  const handleApply = () => {
    triggerHaptic('medium');
    onApply();
    onClose();
  };

  const handleTabChange = (tab: TabType) => {
    triggerHaptic('light');
    setActiveTab(tab);
  };

  const handleThemeToggle = (themeId: string) => {
    triggerHaptic('light');
    onThemeToggle(themeId);
  };

  const handleAgeToggle = (ageId: string) => {
    triggerHaptic('light');
    onAgeToggle(ageId);
  };

  const handlePriceChange = (index: number | null) => {
    triggerHaptic('light');
    onPriceChange(index);
  };

  const tabs: { id: TabType; label: string; count: number }[] = [
    { id: 'theme', label: language === 'nl' ? 'Thema' : language === 'de' ? 'Thema' : 'Theme', count: selectedThemes.length },
    { id: 'age', label: language === 'nl' ? 'Leeftijd' : language === 'de' ? 'Alter' : 'Age', count: selectedAges.length },
    { id: 'price', label: language === 'nl' ? 'Prijs' : language === 'de' ? 'Preis' : 'Price', count: selectedPriceRange !== null ? 1 : 0 },
  ];

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-[60] animate-fade-in"
        onClick={onClose}
      />
      <div
        className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-[60] flex flex-col animate-slide-up"
        style={{
          maxHeight: '90vh',
          animation: 'slideUp 0.3s ease-out'
        }}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-gray-900">
              {language === 'nl' ? 'Filters' : 'Filters'}
            </h2>
            {activeCount > 0 && (
              <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {activeCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 active:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="flex border-b border-gray-100 px-2 bg-gray-50/50">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex-1 py-3 px-2 text-sm font-semibold transition-all relative ${
                activeTab === tab.id
                  ? 'text-red-600'
                  : 'text-gray-500'
              }`}
            >
              <span className="flex items-center justify-center gap-1.5">
                {tab.label}
                {tab.count > 0 && (
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.id
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </span>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-red-600 rounded-full" />
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {activeTab === 'theme' && (
            <div className="p-4">
              <div className="sticky top-0 bg-white pb-3 -mt-1 pt-1 z-10">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder={language === 'nl' ? 'Zoek thema...' : language === 'de' ? 'Themen suchen...' : 'Search themes...'}
                    value={themeSearch}
                    onChange={(e) => setThemeSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:bg-white border border-transparent focus:border-red-200 transition-all"
                  />
                  {themeSearch && (
                    <button
                      onClick={() => setThemeSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                {filteredThemes.map((theme) => {
                  const isSelected = selectedThemes.includes(theme.id);
                  return (
                    <button
                      key={theme.id}
                      onClick={() => handleThemeToggle(theme.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl transition-all active:scale-[0.98] ${
                        isSelected
                          ? 'bg-red-50 border-2 border-red-200'
                          : 'bg-gray-50 border-2 border-transparent active:bg-gray-100'
                      }`}
                    >
                      <span className={`font-medium text-sm ${isSelected ? 'text-red-700' : 'text-gray-700'}`}>
                        {theme.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs ${isSelected ? 'text-red-500' : 'text-gray-400'}`}>
                          {themeCounts[theme.id] || 0}
                        </span>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" strokeWidth={3} />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
                {filteredThemes.length === 0 && (
                  <p className="text-center text-gray-500 py-8 text-sm">
                    {language === 'nl' ? 'Geen thema\'s gevonden' : language === 'de' ? 'Keine Themen gefunden' : 'No themes found'}
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'age' && (
            <div className="p-4 space-y-1.5">
              {ageRanges.filter(age => (ageCounts[age.id] || 0) > 0).map((age) => {
                const isSelected = selectedAges.includes(age.id);
                const displayLabel = language === 'nl' && age.label_nl ? age.label_nl : language === 'de' && age.label_de ? age.label_de : age.label;
                return (
                  <button
                    key={age.id}
                    onClick={() => handleAgeToggle(age.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'bg-red-50 border-2 border-red-200'
                        : 'bg-gray-50 border-2 border-transparent active:bg-gray-100'
                    }`}
                  >
                    <span className={`font-medium text-sm ${isSelected ? 'text-red-700' : 'text-gray-700'}`}>
                      {displayLabel}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${isSelected ? 'text-red-500' : 'text-gray-400'}`}>
                        {ageCounts[age.id] || 0}
                      </span>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" strokeWidth={3} />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'price' && (
            <div className="p-4 space-y-1.5">
              {PRICE_RANGES.map((range, index) => {
                const isSelected = selectedPriceRange === index;
                return (
                  <button
                    key={index}
                    onClick={() => handlePriceChange(isSelected ? null : index)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'bg-red-50 border-2 border-red-200'
                        : 'bg-gray-50 border-2 border-transparent active:bg-gray-100'
                    }`}
                  >
                    <span className={`font-medium text-sm ${isSelected ? 'text-red-700' : 'text-gray-700'}`}>
                      {language === 'nl' ? range.label_nl : language === 'de' ? range.label_de : range.label}
                    </span>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t border-gray-100 p-4 bg-white safe-area-bottom">
          <div className="flex gap-3">
            {activeCount > 0 && (
              <button
                onClick={() => {
                  triggerHaptic('light');
                  onClearAll();
                }}
                className="flex-1 py-3.5 px-4 rounded-xl font-semibold text-gray-700 bg-gray-100 active:bg-gray-200 transition-colors text-sm"
              >
                {language === 'nl' ? 'Wissen' : language === 'de' ? 'Leeren' : 'Clear'} ({activeCount})
              </button>
            )}
            <button
              onClick={handleApply}
              className={`py-3.5 px-6 rounded-xl font-bold text-white bg-red-600 active:bg-red-700 transition-colors text-sm ${
                activeCount > 0 ? 'flex-1' : 'w-full'
              }`}
            >
              {language === 'nl' ? 'Toon' : language === 'de' ? 'Zeige' : 'Show'} {resultCount} {language === 'nl' ? 'resultaten' : language === 'de' ? 'Ergebnisse' : 'results'}
            </button>
          </div>
        </div>

        <style>{`
          @keyframes slideUp {
            from { transform: translateY(100%); }
            to { transform: translateY(0); }
          }
          .safe-area-bottom {
            padding-bottom: max(1rem, env(safe-area-inset-bottom));
          }
        `}</style>
      </div>
    </>
  );
}
