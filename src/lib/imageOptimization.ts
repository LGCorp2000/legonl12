export interface ImageOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'jpeg' | 'png';
}

export function optimizeImageUrl(url: string, options: ImageOptions = {}): string {
  if (!url || !url.includes('supabase.co/storage')) {
    return url;
  }

  const { width = 800, height, quality = 75, format = 'webp' } = options;

  const params = new URLSearchParams();
  if (width) params.append('width', width.toString());
  if (height) params.append('height', height.toString());
  params.append('quality', quality.toString());
  if (format) params.append('format', format);

  return `${url}?${params.toString()}`;
}

export function getResponsiveImageSizes(url: string) {
  return {
    thumbnail: optimizeImageUrl(url, { width: 200, quality: 70 }),
    small: optimizeImageUrl(url, { width: 400, quality: 75 }),
    medium: optimizeImageUrl(url, { width: 800, quality: 80 }),
    large: optimizeImageUrl(url, { width: 1200, quality: 85 }),
    original: url,
  };
}

export function preloadCriticalImages(urls: string[]) {
  if (typeof window === 'undefined') return;

  urls.forEach((url) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = url;
    document.head.appendChild(link);
  });
}

export function preconnectToImageDomains() {
  if (typeof window === 'undefined') return;

  const domains = [
    'https://nsfinmqvpwnvjbflcqru.supabase.co',
    'https://images.pexels.com',
  ];

  domains.forEach((domain) => {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = domain;
    link.crossOrigin = 'anonymous';
    if (!document.querySelector(`link[href="${domain}"]`)) {
      document.head.appendChild(link);
    }
  });
}
