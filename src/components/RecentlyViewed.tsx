import { useEffect, useState } from 'react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import { Clock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function RecentlyViewed() {
  const { t } = useLanguage();
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('recentlyViewed');
    if (stored) {
      try {
        const products = JSON.parse(stored);
        setRecentProducts(products.slice(0, 4));
      } catch (e) {
        console.error('Error loading recently viewed:', e);
      }
    }
  }, []);

  if (recentProducts.length === 0) return null;

  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <Clock className="w-6 h-6 text-gray-600" />
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{t('home.recentlyViewed')}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function addToRecentlyViewed(product: Product) {
  const stored = localStorage.getItem('recentlyViewed');
  let products: Product[] = [];

  if (stored) {
    try {
      products = JSON.parse(stored);
    } catch (e) {
      console.error('Error parsing recently viewed:', e);
    }
  }

  products = products.filter(p => p.id !== product.id);
  products.unshift(product);
  products = products.slice(0, 12);

  localStorage.setItem('recentlyViewed', JSON.stringify(products));
}
