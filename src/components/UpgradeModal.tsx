import { Check, ExternalLink, KeyRound, Loader2, Lock, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BRAND } from '../config/brand';
import { trackEvent } from '../lib/analytics';
import { activateLicenseKey, type ProEntitlement } from '../lib/entitlements';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  entitlement: ProEntitlement;
  initialKey?: string;
  initialError?: string | null;
  onActivated: (entitlement: ProEntitlement) => void;
  onRevertFree: () => void;
  onNavigateLegal: (path: string) => void;
}

const IS_DEV = import.meta.env.DEV;

export function UpgradeModal({
  open,
  onClose,
  entitlement,
  initialKey = '',
  initialError = null,
  onActivated,
  onRevertFree,
  onNavigateLegal,
}: UpgradeModalProps) {
  const [licenseInput, setLicenseInput] = useState(initialKey);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (initialKey) setLicenseInput(initialKey);
      if (initialError) setError(initialError);
    }
  }, [open, initialKey, initialError]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isVerifying) return;
    setError(null);
    setSuccessMsg(null);
    setIsVerifying(true);

    try {
      const res = await activateLicenseKey(licenseInput);
      if (!res.ok || !res.entitlement) {
        setError(res.error || 'Could not verify license key.');
        return;
      }
      onActivated(res.entitlement);
      trackEvent('license_activated', { plan: res.entitlement.plan });
      setSuccessMsg('Pro unlocked. Watermark removed and 1080p/60fps enabled.');
      setLicenseInput('');
    } finally {
      setIsVerifying(false);
    }
  };

  const hasFoundingUrl = Boolean(BRAND.pricing.foundingCheckoutUrl);
  const hasMonthlyUrl = Boolean(BRAND.pricing.monthlyCheckoutUrl);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-title"
    >
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/25">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="mb-1.5 flex items-center gap-2 font-mono text-[11px] font-semibold text-orange-600">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-600" />
            <span>{BRAND.name} Pro</span>
          </div>
          <h2 id="upgrade-title" className="text-lg font-bold tracking-tight text-slate-950">
            Clean 1080p / 60fps exports with zero watermark
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Every frame renders locally in your browser with WebCodecs—no account needed, no upload queues, and no render caps.
          </p>
        </div>

        {/* Plan Comparison */}
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          {/* Free */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-900">Free</span>
              <span className="font-mono text-sm font-semibold text-slate-600">$0</span>
            </div>
            <ul className="mt-3.5 space-y-2.5 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span>Unlimited 720p / 30fps MP4 exports</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span>All 3 templates, 5 themes &amp; motion feels</span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>Subtle corner watermark ({BRAND.domain})</span>
              </li>
            </ul>
          </div>

          {/* Founding Pass */}
          <div className="rounded-xl border-2 border-slate-950 bg-white p-4 shadow-xs">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-bold text-slate-950">Founding Pass</span>
              <span className="font-mono text-sm font-bold text-orange-600">
                {BRAND.pricing.foundingPassPrice}
              </span>
            </div>
            <ul className="mt-3.5 space-y-2.5 text-xs text-slate-800">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
                <span>Zero watermark on every export</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
                <span>1080p / 60fps H.264 MP4 output</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
                <span>Custom brand hex accent colors</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
                <span>14-day no-questions-asked refund</span>
              </li>
            </ul>

            <div className="mt-4 flex flex-col gap-2">
              {hasFoundingUrl ? (
                <a
                  href={BRAND.pricing.foundingCheckoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-orange-700"
                >
                  <span>Get Founding Pass ({BRAND.pricing.foundingPassPrice})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : IS_DEV ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                  Dev mode: wire checkout via{' '}
                  <code className="font-mono font-semibold text-slate-900">
                    VITE_PRO_FOUNDING_PASS_URL
                  </code>
                  .
                </div>
              ) : (
                <a
                  href={`mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(`${BRAND.name} Founding Pass Early Access`)}`}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  <span>Request Founding Pass ({BRAND.pricing.foundingPassPrice})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}

              {hasMonthlyUrl && (
                <a
                  href={BRAND.pricing.monthlyCheckoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
                >
                  <span>Or subscribe {BRAND.pricing.monthlyPrice}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* License Activation */}
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
          {entitlement.isPro ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <Check className="h-4 w-4" />
                <span>
                  Pro active ({entitlement.plan}
                  {entitlement.licenseKey ? ` · ${entitlement.licenseKey}` : ''})
                </span>
              </div>
              <button
                type="button"
                onClick={onRevertFree}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
              >
                Switch back to Free
              </button>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="space-y-2">
              <label
                htmlFor="license-key-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"
              >
                <KeyRound className="h-3.5 w-3.5 text-slate-600" />
                <span>
                  {IS_DEV
                    ? 'License key (dev preview key: FOUNDER-2026)'
                    : 'Already purchased? Paste your license key'}
                </span>
              </label>
              <div className="flex gap-2">
                <input
                  id="license-key-input"
                  type="text"
                  disabled={isVerifying}
                  value={licenseInput}
                  onChange={(e) => setLicenseInput(e.target.value)}
                  placeholder={IS_DEV ? 'FOUNDER-2026' : 'Paste license key from receipt email'}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none focus:ring-2 focus:ring-orange-500/15 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Verifying…</span>
                    </>
                  ) : (
                    <span>Activate</span>
                  )}
                </button>
              </div>
              {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
              {successMsg && <p className="text-xs font-medium text-emerald-700">{successMsg}</p>}
            </form>
          )}

          {/* Subtle Legal / Refund Links */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500">
            <span>Commercial use included · Instant email key delivery</span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateLegal('/terms');
                }}
                className="hover:text-slate-900 hover:underline"
              >
                Terms
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateLegal('/privacy');
                }}
                className="hover:text-slate-900 hover:underline"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateLegal('/refunds');
                }}
                className="hover:text-slate-900 hover:underline"
              >
                Refunds
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
