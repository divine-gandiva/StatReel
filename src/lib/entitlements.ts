const PRO_STORAGE_KEY = 'statreel_pro_entitlement_v1';
const DEV_TEST_KEY = 'FOUNDER-2026';

export interface ProEntitlement {
  isPro: boolean;
  plan: 'free' | 'founding_pass' | 'monthly' | 'preview';
  licenseKey?: string;
  verifiedAt?: string;
}

export interface ActivationResult {
  ok: boolean;
  entitlement?: ProEntitlement;
  error?: string;
}

/**
 * Extracts a license key passed back from checkout redirect (?license_key=... or ?key=...)
 * and cleans sensitive/redirect params from the URL bar without unlocking anything unverified.
 */
export function extractCheckoutLicenseKeyFromUrl(): string | null {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  const rawKey = (params.get('license_key') || params.get('key') || '').trim();
  const hasCheckoutParams =
    params.has('license_key') ||
    params.has('key') ||
    params.has('pro') ||
    params.has('payment_id') ||
    params.has('status');

  if (hasCheckoutParams) {
    params.delete('license_key');
    params.delete('key');
    params.delete('pro');
    params.delete('payment_id');
    params.delete('status');
    const cleanUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', cleanUrl);
  }

  if (!rawKey) return null;
  // Dodo can return comma-separated keys if quantity > 1; take the first key.
  return rawKey.split(',')[0].trim() || null;
}

export function readProEntitlement(): ProEntitlement {
  if (typeof window === 'undefined') {
    return { isPro: false, plan: 'free' };
  }

  try {
    const raw = window.localStorage.getItem(PRO_STORAGE_KEY);
    if (!raw) return { isPro: false, plan: 'free' };
    const parsed = JSON.parse(raw) as ProEntitlement;
    if (typeof parsed.isPro !== 'boolean') {
      return { isPro: false, plan: 'free' };
    }
    // Never honor local-only dev preview entitlements in production builds
    if (!import.meta.env.DEV && parsed.plan === 'preview') {
      return { isPro: false, plan: 'free' };
    }
    return parsed;
  } catch {
    return { isPro: false, plan: 'free' };
  }
}

export function saveProEntitlement(entitlement: ProEntitlement): void {
  try {
    window.localStorage.setItem(PRO_STORAGE_KEY, JSON.stringify(entitlement));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Validates a license key securely via POST /api/verify-license.
 * Local dev-only preview key (`FOUNDER-2026`) is strictly gated behind `import.meta.env.DEV`.
 */
export async function activateLicenseKey(inputKey: string): Promise<ActivationResult> {
  const trimmed = inputKey.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter your license key from your purchase email.' };
  }

  // Strictly local development preview key (stripped from production builds by Vite)
  if (import.meta.env.DEV && trimmed.toUpperCase() === DEV_TEST_KEY) {
    const entitlement: ProEntitlement = {
      isPro: true,
      plan: 'preview',
      licenseKey: DEV_TEST_KEY,
      verifiedAt: new Date().toISOString(),
    };
    saveProEntitlement(entitlement);
    return { ok: true, entitlement };
  }

  try {
    const response = await fetch('/api/verify-license', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: trimmed }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      valid?: boolean;
      plan?: 'founding_pass' | 'monthly';
      licenseKey?: string;
      error?: string;
    };

    if (!response.ok || !data.valid) {
      return {
        ok: false,
        error: data.error || 'License key could not be verified. Double-check the key and try again.',
      };
    }

    const entitlement: ProEntitlement = {
      isPro: true,
      plan: data.plan === 'monthly' ? 'monthly' : 'founding_pass',
      licenseKey: data.licenseKey || trimmed,
      verifiedAt: new Date().toISOString(),
    };
    saveProEntitlement(entitlement);
    return { ok: true, entitlement };
  } catch {
    return {
      ok: false,
      error: 'Could not reach the license verification server. Check your connection and try again.',
    };
  }
}
