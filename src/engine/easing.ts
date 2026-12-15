export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function segmentProgress(timeSec: number, startSec: number, durationSec: number): number {
  if (durationSec <= 0) return timeSec >= startSec ? 1 : 0;
  return clamp01((timeSec - startSec) / durationSec);
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function easeOutQuint(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 5);
}

export function easeOutBackSoft(t: number): number {
  const x = clamp01(t);
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

export function formatAnimatedNumber(
  value: number,
  decimals: number,
  prefix = '',
  suffix = ''
): string {
  const safeDecimals = Math.max(0, Math.min(3, Math.round(decimals)));
  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: safeDecimals,
    maximumFractionDigits: safeDecimals,
  });
  return `${prefix}${formatted}${suffix}`;
}
