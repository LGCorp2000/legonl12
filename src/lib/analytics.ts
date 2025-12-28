import { supabase } from './supabase';

export const analytics = {
  trackProductView: async (productId: string, userId?: string) => {
    try {
      const sessionId = getSessionId();
      await supabase.from('product_views').insert({
        product_id: productId,
        user_id: userId || null,
        session_id: sessionId,
        referrer: document.referrer || null,
      });
    } catch (error) {
      console.error('Error tracking product view:', error);
    }
  },

  trackSearch: async (query: string, resultsCount: number, userId?: string): Promise<string | null> => {
    try {
      const { data, error } = await supabase
        .from('search_queries')
        .insert({
          query: query.trim(),
          results_count: resultsCount,
          user_id: userId || null,
        })
        .select('id')
        .single();

      if (error) throw error;

      if (data?.id) {
        sessionStorage.setItem('lastSearchId', data.id);
        return data.id;
      }
      return null;
    } catch (error) {
      console.error('Error tracking search:', error);
      return null;
    }
  },

  trackSearchClick: async (productId: string) => {
    try {
      const lastSearchId = sessionStorage.getItem('lastSearchId');
      if (!lastSearchId) return;

      await supabase
        .from('search_queries')
        .update({ clicked_product_id: productId })
        .eq('id', lastSearchId);

      sessionStorage.removeItem('lastSearchId');
    } catch (error) {
      console.error('Error tracking search click:', error);
    }
  },

  trackAddToCart: (productId: string, quantity: number, price: number) => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'add_to_cart', {
        currency: 'EUR',
        value: price * quantity,
        items: [{
          item_id: productId,
          quantity: quantity,
        }]
      });
    }
  },

  trackPurchase: (orderId: string, value: number, items: any[]) => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'purchase', {
        transaction_id: orderId,
        value: value,
        currency: 'EUR',
        items: items
      });
    }
  },

  trackEvent: (eventName: string, params?: Record<string, any>) => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', eventName, params);
    }
  }
};

function getSessionId(): string {
  let sessionId = sessionStorage.getItem('analyticsSessionId');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('analyticsSessionId', sessionId);
  }
  return sessionId;
}
