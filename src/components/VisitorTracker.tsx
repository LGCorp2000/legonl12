import { useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const TRACKING_ENABLED = import.meta.env.VITE_ENABLE_VISITOR_TRACKING !== 'false';

const getSessionId = () => {
  let sessionId = localStorage.getItem('visitor_session_id');
  if (!sessionId) {
    sessionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('visitor_session_id', sessionId);
  }
  return sessionId;
};

export function VisitorTracker() {
  const location = useLocation();
  const { user } = useAuth();
  const lastUpdateRef = useRef<number>(0);
  const sessionIdRef = useRef(getSessionId());
  const isFirstLoadRef = useRef(true);

  const trackVisit = useCallback(async () => {
    if (!TRACKING_ENABLED) return;

    const now = Date.now();
    if (now - lastUpdateRef.current < 60000) {
      return;
    }
    lastUpdateRef.current = now;

    try {
      const currentPage = location.pathname + location.search;
      const pageTitle = document.title || 'BricksHub';
      const userAgent = navigator.userAgent;
      const referrer = document.referrer || null;

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), 3000)
      );

      const trackPromise = supabase.rpc('upsert_visitor_activity', {
        p_session_id: sessionIdRef.current,
        p_user_id: user?.id || null,
        p_current_page: currentPage,
        p_page_title: pageTitle,
        p_user_agent: userAgent,
        p_is_authenticated: !!user,
        p_referrer: referrer,
      });

      await Promise.race([trackPromise, timeoutPromise]);
    } catch (error) {
      // Silently fail
    }
  }, [location.pathname, location.search, user]);

  useEffect(() => {
    if (!TRACKING_ENABLED) return;

    if (isFirstLoadRef.current) {
      isFirstLoadRef.current = false;
      const timer = setTimeout(() => {
        trackVisit();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [trackVisit]);

  useEffect(() => {
    if (!TRACKING_ENABLED) return;

    const handleBeforeUnload = () => {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://nsfinmqvpwnvjbflcqru.supabase.co';

      const blob = new Blob([JSON.stringify({
        p_session_id: sessionIdRef.current,
        p_user_id: user?.id || null,
        p_current_page: location.pathname + location.search,
        p_page_title: document.title,
        p_user_agent: navigator.userAgent,
        p_is_authenticated: !!user,
        p_referrer: document.referrer || null,
      })], { type: 'application/json' });

      navigator.sendBeacon(
        `${supabaseUrl}/rest/v1/rpc/upsert_visitor_activity`,
        blob
      );
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [user, location]);

  return null;
}
