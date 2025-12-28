import { supabase } from './supabase';
import { Product } from '../types';

let sessionId: string | null = null;

function getSessionId(): string {
  if (!sessionId) {
    sessionId = localStorage.getItem('sessionId');
    if (!sessionId) {
      sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('sessionId', sessionId);
    }
  }
  return sessionId;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export async function trackProductView(
  productId: string,
  themeId?: string,
  ageRangeId?: string,
  durationSeconds: number = 0
) {
  const { data: { user } } = await supabase.auth.getUser();

  await supabase.from('browsing_history').insert({
    user_id: user?.id || null,
    session_id: getSessionId(),
    product_id: productId,
    theme_id: themeId || null,
    age_range_id: ageRangeId || null,
    duration_seconds: durationSeconds,
  });
}

async function getUserPreferences() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  return data;
}

export async function getPersonalizedRecommendations(limit: number = 12): Promise<Product[]> {
  const { data: { user } } = await supabase.auth.getUser();

  let themeIds: string[] = [];
  let ageRangeIds: string[] = [];

  if (user) {
    const { data: history } = await supabase
      .from('browsing_history')
      .select('theme_id, age_range_id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (history) {
      themeIds = [...new Set(history.map(h => h.theme_id).filter(Boolean))];
      ageRangeIds = [...new Set(history.map(h => h.age_range_id).filter(Boolean))];
    }
  } else {
    const { data: history } = await supabase
      .from('browsing_history')
      .select('theme_id, age_range_id')
      .eq('session_id', getSessionId())
      .order('created_at', { ascending: false })
      .limit(20);

    if (history) {
      themeIds = [...new Set(history.map(h => h.theme_id).filter(Boolean))];
      ageRangeIds = [...new Set(history.map(h => h.age_range_id).filter(Boolean))];
    }
  }

  if (themeIds.length === 0 && ageRangeIds.length === 0) {
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('is_featured', true)
      .gt('stock_quantity', 0)
      .order('created_at', { ascending: false })
      .limit(limit);

    return data || [];
  }

  let query = supabase
    .from('products')
    .select('*')
    .gt('stock_quantity', 0);

  if (themeIds.length > 0) {
    query = query.in('theme_id', themeIds);
  }

  if (ageRangeIds.length > 0) {
    query = query.in('age_range_id', ageRangeIds);
  }

  const { data } = await query
    .order('created_at', { ascending: false })
    .limit(limit);

  return data || [];
}

export async function getFrequentlyBoughtTogether(productId: string, limit: number = 3): Promise<Product[]> {
  const { data: currentProduct } = await supabase
    .from('products')
    .select('theme_id, age_range_id, price')
    .eq('id', productId)
    .maybeSingle();

  if (!currentProduct) return [];

  const { data: productOrders } = await supabase
    .from('order_items')
    .select('order_id')
    .eq('product_id', productId)
    .limit(100);

  if (!productOrders || productOrders.length === 0) {
    return getVariedRecommendations(productId, currentProduct, limit);
  }

  const orderIds = productOrders.map(o => o.order_id);

  const { data: coProducts } = await supabase
    .from('order_items')
    .select('product_id, products(*)')
    .in('order_id', orderIds)
    .neq('product_id', productId)
    .gt('products.stock_quantity', 0);

  if (!coProducts || coProducts.length === 0) {
    return getVariedRecommendations(productId, currentProduct, limit);
  }

  const productCounts = coProducts.reduce((acc: Record<string, { count: number; product: Product }>, item) => {
    const product = item.products as unknown as Product;
    const pid = item.product_id;

    if (currentProduct.theme_id && product.theme_id !== currentProduct.theme_id) {
      return acc;
    }

    if (!acc[pid]) {
      acc[pid] = { count: 0, product };
    }
    acc[pid].count++;
    return acc;
  }, {});

  const sorted = Object.values(productCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map(item => item.product);

  if (sorted.length < limit && currentProduct.theme_id) {
    const existingIds = [productId, ...sorted.map(p => p.id)];
    const additionalProducts = await getVariedRecommendations(
      productId,
      currentProduct,
      limit - sorted.length,
      existingIds
    );
    sorted.push(...additionalProducts);
  }

  return sorted;
}

async function getVariedRecommendations(
  productId: string,
  currentProduct: { theme_id: string | null; age_range_id: string | null; price: number },
  limit: number,
  excludeIds: string[] = []
): Promise<Product[]> {
  const allExcludeIds = [productId, ...excludeIds];
  const results: Product[] = [];
  const strategies = shuffleArray(['sameTheme', 'sameAge', 'similarPrice', 'popular']);

  for (const strategy of strategies) {
    if (results.length >= limit) break;

    const remaining = limit - results.length;
    const existingIds = [...allExcludeIds, ...results.map(p => p.id)];

    let products: Product[] = [];

    switch (strategy) {
      case 'sameTheme':
        if (currentProduct.theme_id) {
          products = await fetchRandomFromTheme(currentProduct.theme_id, existingIds, remaining * 2);
        }
        break;

      case 'sameAge':
        if (currentProduct.age_range_id) {
          products = await fetchRandomFromAgeRange(currentProduct.age_range_id, existingIds, remaining * 2);
        }
        break;

      case 'similarPrice':
        products = await fetchSimilarPrice(currentProduct.price, existingIds, remaining * 2);
        break;

      case 'popular':
        products = await fetchPopularProducts(existingIds, remaining * 2);
        break;
    }

    const shuffled = shuffleArray(products);
    for (const product of shuffled) {
      if (results.length >= limit) break;
      if (!existingIds.includes(product.id)) {
        results.push(product);
      }
    }
  }

  if (results.length < limit) {
    const existingIds = [...allExcludeIds, ...results.map(p => p.id)];
    const fallback = await fetchRandomProducts(existingIds, limit - results.length);
    results.push(...fallback);
  }

  return shuffleArray(results).slice(0, limit);
}

async function fetchRandomFromTheme(themeId: string, excludeIds: string[], limit: number): Promise<Product[]> {
  const { data } = await supabase
    .from('products')
    .select('*')
    .eq('theme_id', themeId)
    .not('id', 'in', `(${excludeIds.join(',')})`)
    .gt('stock_quantity', 0)
    .limit(limit * 3);

  return shuffleArray(data || []).slice(0, limit);
}

async function fetchRandomFromAgeRange(ageRangeId: string, excludeIds: string[], limit: number): Promise<Product[]> {
  const { data } = await supabase
    .from('products')
    .select('*')
    .eq('age_range_id', ageRangeId)
    .not('id', 'in', `(${excludeIds.join(',')})`)
    .gt('stock_quantity', 0)
    .limit(limit * 3);

  return shuffleArray(data || []).slice(0, limit);
}

async function fetchSimilarPrice(price: number, excludeIds: string[], limit: number): Promise<Product[]> {
  const minPrice = price * 0.5;
  const maxPrice = price * 1.5;

  const { data } = await supabase
    .from('products')
    .select('*')
    .gte('price', minPrice)
    .lte('price', maxPrice)
    .not('id', 'in', `(${excludeIds.join(',')})`)
    .gt('stock_quantity', 0)
    .limit(limit * 3);

  return shuffleArray(data || []).slice(0, limit);
}

async function fetchPopularProducts(excludeIds: string[], limit: number): Promise<Product[]> {
  const { data } = await supabase
    .from('products')
    .select('*')
    .eq('is_featured', true)
    .not('id', 'in', `(${excludeIds.join(',')})`)
    .gt('stock_quantity', 0)
    .limit(limit * 3);

  return shuffleArray(data || []).slice(0, limit);
}

async function fetchRandomProducts(excludeIds: string[], limit: number): Promise<Product[]> {
  const { data } = await supabase
    .from('products')
    .select('*')
    .not('id', 'in', `(${excludeIds.join(',')})`)
    .gt('stock_quantity', 0)
    .limit(limit * 5);

  return shuffleArray(data || []).slice(0, limit);
}
