import { useState, useEffect, useRef, useCallback } from 'react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  placeholderColor?: string;
  blurDataUrl?: string;
  aspectRatio?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

function optimizeSupabaseImage(url: string, width?: number, height?: number): string {
  if (!url.includes('supabase.co/storage')) {
    return url;
  }

  const params = new URLSearchParams();
  if (width) params.append('width', width.toString());
  if (height) params.append('height', height.toString());
  params.append('quality', '80');
  params.append('format', 'webp');

  return `${url}?${params.toString()}`;
}

export function LazyImage({
  src,
  alt,
  className = '',
  placeholderColor = '#f3f4f6',
  blurDataUrl,
  aspectRatio,
  priority = false,
  width,
  height,
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(priority);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useRef(false);

  useEffect(() => {
    prefersReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    if (priority) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '50px',
        threshold: 0.01,
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [priority]);

  const handleLoad = useCallback(() => {
    setIsLoaded(true);
  }, []);

  const handleError = useCallback(() => {
    setHasError(true);
    setIsLoaded(true);
  }, []);

  const fallbackSrc = 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg?auto=compress&cs=tinysrgb&w=400';

  const optimizedSrc = optimizeSupabaseImage(src, width, height);

  return (
    <div
      ref={imgRef}
      className={`relative overflow-hidden ${aspectRatio || ''}`}
      style={{ backgroundColor: placeholderColor }}
    >
      {!isLoaded && !prefersReducedMotion.current && (
        <div className="absolute inset-0 skeleton" />
      )}

      {blurDataUrl && !isLoaded && !prefersReducedMotion.current && (
        <img
          src={blurDataUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover img-blur-placeholder"
          style={{ filter: 'blur(20px)', transform: 'scale(1.1)' }}
        />
      )}

      {isInView && (
        <img
          src={hasError ? fallbackSrc : optimizedSrc}
          alt={alt}
          className={`
            ${className}
            ${!prefersReducedMotion.current ? 'transition-opacity duration-300 ease-out' : ''}
            ${isLoaded ? 'opacity-100' : 'opacity-0'}
          `}
          onLoad={handleLoad}
          onError={handleError}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'low'}
        />
      )}
    </div>
  );
}

interface BlurImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}

export function BlurImage({ src, alt, className = '', containerClassName = '' }: BlurImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsLoaded(true);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${containerClassName}`}>
      <div
        className={`absolute inset-0 bg-gray-200 ${!isLoaded ? 'skeleton' : ''}`}
        style={{ display: isLoaded ? 'none' : 'block' }}
      />
      {isInView && (
        <img
          src={src}
          alt={alt}
          className={`
            ${className}
            img-blur-placeholder
            ${isLoaded ? 'loaded' : ''}
          `}
          onLoad={() => setIsLoaded(true)}
          loading="lazy"
          decoding="async"
        />
      )}
    </div>
  );
}
