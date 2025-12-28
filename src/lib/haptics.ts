type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

export function triggerHaptic(type: HapticType = 'light'): void {
  if (!('vibrate' in navigator)) return;

  const patterns: Record<HapticType, number | number[]> = {
    light: 10,
    medium: 20,
    heavy: 30,
    success: [10, 50, 10],
    warning: [20, 30, 20],
    error: [30, 50, 30, 50, 30],
  };

  try {
    navigator.vibrate(patterns[type]);
  } catch {
    // Silently fail if vibration is not supported
  }
}

export function triggerSelectionHaptic(): void {
  triggerHaptic('light');
}

export function triggerImpactHaptic(): void {
  triggerHaptic('medium');
}

export function triggerNotificationHaptic(type: 'success' | 'warning' | 'error' = 'success'): void {
  triggerHaptic(type);
}
