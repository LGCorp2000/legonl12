const EMERGENCY_MODE = import.meta.env.VITE_EMERGENCY_MODE === 'true';

export const isEmergencyMode = () => EMERGENCY_MODE;

export const disableInEmergencyMode = <T>(fn: () => T, fallback?: T): T | undefined => {
  if (EMERGENCY_MODE) {
    return fallback;
  }
  return fn();
};

export const withEmergencyTimeout = async <T>(
  promise: Promise<T>,
  timeout: number = 5000,
  fallback?: T
): Promise<T | undefined> => {
  if (EMERGENCY_MODE) {
    timeout = Math.min(timeout, 3000);
  }

  try {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), timeout)
    );

    return await Promise.race([promise, timeoutPromise]);
  } catch (error) {
    if (fallback !== undefined) {
      return fallback;
    }
    throw error;
  }
};

if (EMERGENCY_MODE) {
  console.warn('🚨 EMERGENCY MODE ENABLED - Heavy features disabled');
}
