import { Check, ExternalLink, KeyRound, Lock, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BRAND } from '../config/brand';
import { activateLicenseKey, type ProEntitlement } from '../lib/entitlements';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  entitlement: ProEntitlement;
  onActivated: (entitlement: ProEntitlement) => void;
  onRevertFree: () => void;
}

export function UpgradeModal({
  open,
  onClose,
  entitlement,
  onActivated,
  onRevertFree,
}: UpgradeModalProps) {
  const [licenseInput, setLicenseInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const res = activateLicenseKey(licenseInput);
    if (!res.ok || !res.entitlement) {
      setError(res.error || 'Could not activate key.');
      return;
    }
    onActivated(res.entitlement);
    setSuccessMsg('Pro unlocked. Watermark removed and 1080p/60fps enabled.');
    setLicenseInput('');
  };

  const hasFoundingUrl = Boolean(BRAND.pricing.foundingCheckoutUrl);
  const hasMonthlyUrl = Boolean(BRAND.pricing.monthlyCheckoutUrl);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-title"
    >
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-950/20">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="border-b border-zinc-200 px-6 py-5">
          <div className="mb-1.5 flex items-center gap-2 font-mono text-[11px] font-semibold text-orange-600">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-600" />
            <span>{BRAND.name} Pro</span>
          </div>
          <h2 id="upgrade-title" className="text-lg font-bold tracking-tight text-zinc-950">
            Clean 1080p / 60fps exports with zero watermark
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600">
            Every frame renders locally in your browser with WebCodecs—no upload queues or render limits.
          </p>
        </div>

        {/* Plan Comparison */}
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          {/* Free */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-zinc-900">Free</span>
              <span className="font-mono text-sm font-semibold text-zinc-600">$0</span>
            </div>
            <ul className="mt-3.5 space-y-2.5 text-xs text-zinc-700">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                <span>Unlimited 720p / 30fps MP4 exports</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                <span>All 3 motion templates & palettes</span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <span>Corner watermark ({BRAND.domain})</span>
              </li>
            </ul>
          </div>

          {/* Founding Pass */}
          <div className="rounded-xl border-2 border-zinc-950 bg-white p-4 shadow-xs">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-bold text-zinc-950">Founding Pass</span>
              <span className="font-mono text-sm font-bold text-orange-600">
                {BRAND.pricing.foundingPassPrice}
              </span>
            </div>
            <ul className="mt-3.5 space-y-2.5 text-xs text-zinc-800">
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
                <span>All upcoming templates included</span>
              </li>
            </ul>

            <div className="mt-4 flex flex-col gap-2">
              {hasFoundingUrl ? (
                <a
                  href={BRAND.pricing.foundingCheckoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
                >
                  <span>Get Founding Pass ({BRAND.pricing.foundingPassPrice})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] leading-relaxed text-zinc-600">
                  Wire checkout via <code className="font-mono font-semibold text-zinc-900">VITE_PRO_FOUNDING_PASS_URL</code>.
                </div>
              )}

              {hasMonthlyUrl && (
                <a
                  href={BRAND.pricing.monthlyCheckoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
                >
                  <span>Or subscribe {BRAND.pricing.monthlyPrice}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* License Activation */}
        <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-4">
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
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100"
              >
                Switch back to Free
              </button>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800">
                <KeyRound className="h-3.5 w-3.5 text-zinc-600" />
                <span>License key (use FOUNDER-2026 to test Pro locally)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={licenseInput}
                  onChange={(e) => setLicenseInput(e.target.value)}
                  placeholder="FOUNDER-2026"
                  className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-mono text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950/10"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-950 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
                >
                  Activate
                </button>
              </div>
              {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
              {successMsg && <p className="text-xs font-medium text-emerald-700">{successMsg}</p>}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
