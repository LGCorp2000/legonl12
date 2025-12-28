import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ChevronRight, Sparkles, Rocket, Castle, Car, Trees, Gamepad2, Building2, Puzzle, Star } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ThemeWithCount {
  id: string;
  name: string;
  count: number;
}

const themeIcons: Record<string, React.ComponentType<any>> = {
  'star wars': Rocket,
  'architecture': Building2,
  'technic': Car,
  'city': Building2,
  'friends': Sparkles,
  'minecraft': Gamepad2,
  'harry potter': Castle,
  'creator': Puzzle,
  'ninjago': Star,
  'disney': Castle,
  'duplo': Puzzle,
  'ideas': Sparkles,
  'icons': Star,
  'speed champions': Car,
  'botanicals': Trees,
};

const getThemeIcon = (themeName: string) => {
  const lowerName = themeName.toLowerCase();
  for (const [key, Icon] of Object.entries(themeIcons)) {
    if (lowerName.includes(key)) {
      return Icon;
    }
  }
  return Puzzle;
};

const themeColors: string[] = [
  'from-red-500 to-red-600',
  'from-blue-500 to-blue-600',
  'from-yellow-500 to-yellow-600',
  'from-green-500 to-green-600',
  'from-purple-500 to-purple-600',
  'from-orange-500 to-orange-600',
  'from-cyan-500 to-cyan-600',
  'from-pink-500 to-pink-600',
  'from-teal-500 to-teal-600',
  'from-amber-500 to-amber-600',
];

export function MobileThemePicker() {
  const { t } = useLanguage();
  const [themes, setThemes] = useState<ThemeWithCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadThemes();
  }, []);

  const loadThemes = async () => {
    try {
      const { data: themeData } = await supabase
        .from('themes')
        .select('id, name');

      const { data: countData } = await supabase.rpc('count_products_by_theme');

      if (themeData && countData) {
        const counts: Record<string, number> = {};
        countData.forEach((row: any) => {
          counts[row.theme_id] = row.count;
        });

        const themesWithCount = themeData
          .map(theme => ({
            ...theme,
            count: counts[theme.id] || 0
          }))
          .filter(theme => theme.count > 0)
          .sort((a, b) => b.count - a.count)
          .slice(0, 12);

        setThemes(themesWithCount);
      }
    } catch (error) {
      console.error('Failed to load themes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="md:hidden py-4 px-4">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-20 h-24 bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="md:hidden bg-white py-4">
      <div className="flex items-center justify-between px-4 mb-3">
        <h2 className="text-lg font-bold text-gray-900">{t('home.shopByTheme')}</h2>
        <Link
          to="/products"
          className="text-sm text-red-600 font-semibold flex items-center"
        >
          {t('common.viewAll')}
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="flex gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide snap-x snap-mandatory">
        {themes.map((theme, index) => {
          const Icon = getThemeIcon(theme.name);
          const colorClass = themeColors[index % themeColors.length];

          return (
            <Link
              key={theme.id}
              to={`/products?themes=${theme.id}`}
              className="flex-shrink-0 snap-start"
            >
              <div className="w-20 flex flex-col items-center">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${colorClass} flex items-center justify-center shadow-lg transform active:scale-95 transition-transform`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <span className="mt-2 text-xs font-medium text-gray-700 text-center line-clamp-2 leading-tight">
                  {theme.name}
                </span>
                <span className="text-[10px] text-gray-500">
                  {theme.count} {t('common.items')}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
