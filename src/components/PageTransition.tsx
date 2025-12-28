import { useEffect, useState, ReactNode, useRef, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

interface PageTransitionProps {
  children: ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const [displayState, setDisplayState] = useState<'visible' | 'exiting' | 'entering'>('visible');
  const previousPathRef = useRef(location.pathname);
  const prefersReducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useEffect(() => {
    if (previousPathRef.current !== location.pathname) {
      if (prefersReducedMotion) {
        previousPathRef.current = location.pathname;
        return;
      }

      setDisplayState('exiting');

      const exitTimeout = setTimeout(() => {
        setDisplayState('entering');
        previousPathRef.current = location.pathname;

        const enterTimeout = setTimeout(() => {
          setDisplayState('visible');
        }, 250);

        return () => clearTimeout(enterTimeout);
      }, 150);

      return () => clearTimeout(exitTimeout);
    }
  }, [location.pathname, prefersReducedMotion]);

  const getTransitionClasses = () => {
    if (prefersReducedMotion) return '';

    switch (displayState) {
      case 'exiting':
        return 'opacity-0 transform translate-y-1';
      case 'entering':
        return 'opacity-0 transform translate-y-2';
      case 'visible':
      default:
        return 'opacity-100 transform translate-y-0';
    }
  };

  return (
    <div
      className={`
        transition-all duration-200 ease-out-expo will-change-transform
        ${getTransitionClasses()}
      `}
    >
      {children}
    </div>
  );
}

export function usePageTransition() {
  const location = useLocation();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const prefersReducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useEffect(() => {
    if (prefersReducedMotion) return;

    setIsTransitioning(true);
    const timeout = setTimeout(() => setIsTransitioning(false), 300);
    return () => clearTimeout(timeout);
  }, [location.pathname, prefersReducedMotion]);

  return { isTransitioning, pathname: location.pathname };
}

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function FadeIn({ children, delay = 0, className = '' }: FadeInProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay, prefersReducedMotion]);

  return (
    <div
      ref={ref}
      className={`
        ${className}
        ${prefersReducedMotion ? '' : 'transition-all duration-500 ease-out'}
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}
      `}
    >
      {children}
    </div>
  );
}
