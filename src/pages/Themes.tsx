import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Theme } from '../types';
import { Blocks, ChevronRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ThemeWithCount extends Theme {
  product_count: number;
  preview_images: string[];
}

export function Themes() {
  const { language } = useLanguage();
  const [themes, setThemes] = useState<ThemeWithCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadThemes();
  }, [language]);

  const loadThemes = async () => {
    setLoading(true);

    const { data: themeData } = await supabase
      .from('themes')
      .select('*')
      .order('name');

    if (themeData) {
      const themesWithData = await Promise.all(
        themeData.map(async (theme) => {
          let productQuery = supabase
            .from('products')
            .select('images', { count: 'exact' })
            .eq('theme_id', theme.id);

          // Filter by language availability
          if (language === 'nl') {
            productQuery = productQuery.not('name_nl', 'is', null);
          }

          const { data: products, count } = await productQuery.limit(3);

          const previewImages = products
            ?.map(p => p.images?.[0])
            .filter(Boolean)
            .slice(0, 3) || [];

          return {
            ...theme,
            product_count: count || 0,
            preview_images: previewImages,
          };
        })
      );

      setThemes(themesWithData.filter(t => t.product_count > 0));
    }

    setLoading(false);
  };

  const getThemeColor = (themeName: string) => {
    const colors: Record<string, string> = {
      'Star Wars': 'from-gray-900 to-gray-700',
      'Harry Potter': 'from-purple-900 to-purple-700',
      'City': 'from-blue-600 to-blue-400',
      'Technic': 'from-orange-600 to-orange-400',
      'Friends': 'from-pink-500 to-pink-300',
      'Ninjago': 'from-red-700 to-red-500',
      'Creator': 'from-green-600 to-green-400',
      'Architecture': 'from-slate-700 to-slate-500',
      'Marvel': 'from-red-600 to-blue-600',
      'DC': 'from-blue-900 to-gray-700',
      'Disney': 'from-pink-400 to-purple-400',
      'Minecraft': 'from-green-700 to-green-500',
    };

    return colors[themeName] || 'from-red-600 to-red-400';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-2xl mb-4">
            <Blocks className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">LEGO Themes</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Explore our complete collection organized by theme. From iconic Star Wars sets to creative Technic builds.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm animate-pulse overflow-hidden">
                <div className="h-64 bg-gray-200"></div>
                <div className="p-6 space-y-3">
                  <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {themes.map((theme) => (
              <Link
                key={theme.id}
                to={`/products?themes=${theme.id}`}
                className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
              >
                <div className={`relative h-64 bg-gradient-to-br ${getThemeColor(theme.name)} overflow-hidden`}>
                  {theme.preview_images.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2 p-4 h-full">
                      {theme.preview_images.map((image, idx) => (
                        <div key={idx} className="relative bg-white/10 rounded-lg overflow-hidden backdrop-blur-sm">
                          <img
                            src={image}
                            alt=""
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                      ))}
                      {[...Array(Math.max(0, 3 - theme.preview_images.length))].map((_, idx) => (
                        <div key={`empty-${idx}`} className="bg-white/10 rounded-lg backdrop-blur-sm"></div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Blocks className="w-24 h-24 text-white/30" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>

                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="w-2 h-2 rounded-full bg-white/60"></div>
                      <div className="w-2 h-2 rounded-full bg-white/60"></div>
                      <div className="w-2 h-2 rounded-full bg-white/60"></div>
                      <div className="w-2 h-2 rounded-full bg-white/60"></div>
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-1 group-hover:translate-x-1 transition-transform">
                      {theme.name}
                    </h2>
                    <p className="text-white/90 text-sm font-medium">
                      {theme.product_count} {theme.product_count === 1 ? 'set' : 'sets'} available
                    </p>
                  </div>
                </div>

                <div className="p-6 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
                  <span className="text-gray-700 font-semibold group-hover:text-red-600 transition-colors">
                    Browse Collection
                  </span>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-red-600 group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            ))}
          </div>
        )}

        {!loading && themes.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <Blocks className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Themes Available</h2>
            <p className="text-gray-600">Check back soon for new LEGO themes!</p>
          </div>
        )}
      </div>
    </div>
  );
}
