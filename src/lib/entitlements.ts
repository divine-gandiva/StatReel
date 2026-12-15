const PRO_STORAGE_KEY = 'statreel_pro_entitlement_v1';

export interface ProEntitlement {
  isPro: boolean;
  plan: 'free' | 'founding_pass' | 'monthly' | 'preview';
  licenseKey?: string;
}

export function readProEntitlement(): ProEntitlement {
  if (typeof window === 'undefined') {
    return { isPro: false, plan: 'free' };
  }

  // Handle post-checkout redirect (?pro=success)
  const params = new URLSearchParams(window.location.search);
  if (params.get('pro') === 'success') {
    const entitlement: ProEntitlement = {
      isPro: true,
      plan: 'founding_pass',
      licenseKey: params.get('key') || 'CHECKOUT-VERIFIED',
    };
    saveProEntitlement(entitlement);
    params.delete('pro');
    params.delete('key');
    const cleanUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', cleanUrl);
    return entitlement;
  }

  try {
    const raw = window.localStorage.getItem(PRO_STORAGE_KEY);
    if (!raw) return { isPro: false, plan: 'free' };
    const parsed = JSON.parse(raw) as ProEntitlement;
    if (typeof parsed.isPro === 'boolean') return parsed;
  } catch {
    // Ignore corrupted storage
  }
  return { isPro: false, plan: 'free' };
}

export function saveProEntitlement(entitlement: ProEntitlement): void {
  try {
    window.localStorage.setItem(PRO_STORAGE_KEY, JSON.stringify(entitlement));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Validates a license key.
 * When VITE_SUPABASE_URL is configured, swap this body to query your
 * Supabase `licenses` table or Polar/Dodo webhook endpoint.
 */
export function activateLicenseKey(inputKey: string): { ok: boolean; entitlement?: ProEntitlement; error?: string } {
  const normalized = inputKey.trim().toUpperCase();
  if (!normalized) {
    return { ok: false, error: 'Enter a valid license key.' };
  }

  // Built-in founding-pass key format for immediate MVP testing before backend webhook is live
  const validPattern = /^(STATREEL|FOUNDER|PRO)-[A-Z0-9]{4,}(-[A-Z0-9]{4,})?$/;
  if (!validPattern.test(normalized)) {
    return {
      ok: false,
      error: 'Invalid key format. Example test key: FOUNDER-2026',
    };
  }

  const entitlement: ProEntitlement = {
    isPro: true,
    plan: normalized.startsWith('FOUNDER') ? 'founding_pass' : 'monthly',
    licenseKey: normalized,
  };
  saveProEntitlement(entitlement);
  return { ok: true, entitlement };
}
