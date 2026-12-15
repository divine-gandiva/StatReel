export type AnalyticsEventName =
  | 'preview_played'
  | 'mp4_exported'
  | 'upgrade_clicked'
  | 'preset_loaded'
  | 'template_switched'
  | 'license_activated';

interface AnalyticsPayload {
  [key: string]: string | number | boolean | undefined;
}

const STORAGE_KEY = 'statreel_local_funnel_v1';
const DISTINCT_ID_KEY = 'statreel_anon_id_v1';

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: AnalyticsPayload }) => void;
    posthog?: { capture: (event: string, props?: AnalyticsPayload) => void };
  }
}

let initialized = false;

function getAnonymousId(): string {
  if (typeof window === 'undefined') return 'anon';
  try {
    const existing = window.localStorage.getItem(DISTINCT_ID_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sr_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
    window.localStorage.setItem(DISTINCT_ID_KEY, generated);
    return generated;
  } catch {
    return 'anon';
  }
}

function sendPostHogEvent(event: string, props: AnalyticsPayload): void {
  const apiKey = (import.meta.env.VITE_POSTHOG_KEY || '').trim();
  if (!apiKey || typeof window === 'undefined') return;
  const host = (import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com').replace(/\/+$/, '');
  const payload = {
    api_key: apiKey,
    event,
    distinct_id: getAnonymousId(),
    properties: {
      ...props,
      $current_url: window.location.href,
      $pathname: window.location.pathname,
    },
  };
  void fetch(`${host}/capture/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Ignore network errors for analytics
  });
}

/**
 * Initializes optional privacy-friendly analytics (Plausible / PostHog)
 * when environment variables are configured in deployment.
 */
export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') return;
  initialized = true;

  const plausibleDomain = (import.meta.env.VITE_PLAUSIBLE_DOMAIN || '').trim();
  if (plausibleDomain && !document.querySelector('script[data-statreel-plausible]')) {
    const script = document.createElement('script');
    script.defer = true;
    script.setAttribute('data-domain', plausibleDomain);
    script.setAttribute('data-statreel-plausible', 'true');
    script.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(script);
  }

  if ((import.meta.env.VITE_POSTHOG_KEY || '').trim()) {
    sendPostHogEvent('$pageview', {});
  }
}

export function trackEvent(event: AnalyticsEventName, props: AnalyticsPayload = {}): void {
  try {
    // 1. Forward to Plausible if script is installed
    if (typeof window !== 'undefined' && typeof window.plausible === 'function') {
      window.plausible(event, { props });
    }

    // 2. Forward to PostHog SDK if loaded, else lightweight direct HTTP capture
    if (typeof window !== 'undefined' && window.posthog?.capture) {
      window.posthog.capture(event, props);
    } else if ((import.meta.env.VITE_POSTHOG_KEY || '').trim()) {
      sendPostHogEvent(event, props);
    }

    // 3. Persist lightweight local counter for founder validation
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const counts: Record<string, number> = raw ? JSON.parse(raw) : {};
      counts[event] = (counts[event] || 0) + 1;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
    }
  } catch {
    // Analytics must never interrupt UX
  }
}
