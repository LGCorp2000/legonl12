import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let subscription: any = null;

    setTimeout(() => {
      if (!mounted) return;

      (async () => {
        try {
          const { data: { subscription: sub } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!mounted) return;
            setUser(session?.user ?? null);
            if (session?.user) {
              checkAdminStatus(session.user.id).catch(() => {
                setIsAdmin(false);
              });
            } else {
              setIsAdmin(false);
            }
          });

          subscription = sub;

          const { data: { session }, error } = await Promise.race([
            supabase.auth.getSession(),
            new Promise<any>((_, reject) =>
              setTimeout(() => reject(new Error('Timeout')), 2000)
            )
          ]);

          if (!mounted) return;

          if (!error && session?.user) {
            setUser(session.user);
            checkAdminStatus(session.user.id).catch(() => {
              setIsAdmin(false);
            });
          }
        } catch (error) {
          console.error('Auth setup error:', error);
        } finally {
          if (mounted) {
            setLoading(false);
          }
        }
      })();
    }, 0);

    return () => {
      mounted = false;
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  const checkAdminStatus = async (userId: string) => {
    try {
      const { data } = await Promise.race([
        supabase
          .from('user_profiles')
          .select('is_admin')
          .eq('id', userId)
          .maybeSingle(),
        new Promise<any>((_, reject) =>
          setTimeout(() => reject(new Error('Timeout')), 5000)
        )
      ]);

      setIsAdmin(data?.is_admin ?? false);
    } catch {
      setIsAdmin(false);
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (!error && data.user) {
      await supabase.from('user_profiles').insert({ id: data.user.id, full_name: fullName });
    }
    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
