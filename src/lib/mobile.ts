export const isMobileDevice = () => {
  if (typeof window === 'undefined') return false;

  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  ) || window.innerWidth < 768;
};

export const isSlowConnection = () => {
  if (typeof navigator === 'undefined' || !('connection' in navigator)) {
    return false;
  }

  const conn = (navigator as any).connection;
  return conn && (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g' || conn.saveData);
};

export const shouldUseLightMode = () => {
  return isMobileDevice() || isSlowConnection();
};
