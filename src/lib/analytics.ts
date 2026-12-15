export type AnalyticsEventName =
  | 'preview_played'
  | 'mp4_exported'
  | 'upgrade_clicked'
  | 'preset_loaded'
  | 'template_switched';

interface AnalyticsPayload {
  [key: string]: string | number | boolean | undefined;
}

const STORAGE_KEY = 'statreel_local_funnel_v1';

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: AnalyticsPayload }) => void;
    posthog?: { capture: (event: string, props?: AnalyticsPayload) => void };
  }
}

export function trackEvent(event: AnalyticsEventName, props: AnalyticsPayload = {}): void {
  try {
    // 1. Forward to Plausible if script is installed
    if (typeof window !== 'undefined' && typeof window.plausible === 'function') {
      window.plausible(event, { props });
    }

    // 2. Forward to PostHog if loaded
    if (typeof window !== 'undefined' && window.posthog?.capture) {
      window.posthog.capture(event, props);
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
