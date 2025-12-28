import { supabase } from './supabase';

const DEFAULT_TIMEOUT = 5000;

export async function queryWithTimeout<T>(
  queryFn: () => Promise<{ data: T | null; error: any }>,
  timeout: number = DEFAULT_TIMEOUT
): Promise<{ data: T | null; error: any }> {
  try {
    const result = await Promise.race([
      queryFn(),
      new Promise<{ data: null; error: any }>((_, reject) =>
        setTimeout(() => reject(new Error('Query timeout')), timeout)
      )
    ]);
    return result;
  } catch (error) {
    console.error('Query failed or timed out:', error);
    return { data: null, error };
  }
}

;
