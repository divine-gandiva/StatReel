import { ArrowLeft, Mail, ShieldCheck } from 'lucide-react';
import { BRAND } from '../config/brand';

export type LegalDocId = 'terms' | 'privacy' | 'refunds';

interface LegalPageProps {
  doc: LegalDocId;
  onNavigate: (path: string) => void;
}

const DOC_TABS: { id: LegalDocId; path: string; label: string }[] = [
  { id: 'terms', path: '/terms', label: 'Terms of Service' },
  { id: 'privacy', path: '/privacy', label: 'Privacy Policy' },
  { id: 'refunds', path: '/refunds', label: 'Refund Policy' },
];

export function LegalPage({ doc, onNavigate }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Slim Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-white hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {BRAND.name} Studio</span>
          </button>

          <nav aria-label="Legal documents" className="flex items-center gap-1">
            {DOC_TABS.map((tab) => {
              const active = tab.id === doc;
              return (
                <a
                  key={tab.id}
                  href={tab.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tab.path);
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Editorial Document Body */}
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <div className="mb-6 border-b border-slate-200 pb-5">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-orange-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{BRAND.name} Legal</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">
              {doc === 'terms'
                ? 'Terms of Service'
                : doc === 'privacy'
                  ? 'Privacy Policy'
                  : 'Refund Policy'}
            </h1>
            <p className="mt-1.5 text-xs text-slate-500">
              Last updated: December 2026 · Applies to {BRAND.domain}
            </p>
          </div>

          {doc === 'terms' && (
            <div className="space-y-5 text-sm leading-relaxed text-slate-700">
              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">1. What {BRAND.name} Provides</h2>
                <p>
                  {BRAND.name} is a browser-native motion studio that renders animated charts,
                  comparisons, and step explainers directly on your device using WebCodecs. No
                  account creation is required to use the Free tier or activate a Pro license key.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">2. Ownership of Your Exports</h2>
                <p>
                  You retain 100% ownership and full commercial rights to every MP4 video and graphic
                  you create and export using {BRAND.name}—including for YouTube, Instagram Reels,
                  TikTok, X, client presentations, newsletters, and paid courses.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">3. Free &amp; Pro Licensing</h2>
                <p>
                  The Free tier includes unlimited 720p/30fps MP4 exports with a subtle corner
                  attribution watermark. Purchasing a {BRAND.name} Pro plan or Founding Pass grants
                  a personal, non-transferable license key unlocking watermark-free 1080p/60fps
                  exports and custom brand accent colors. Please do not publicly share or resell your
                  license key.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">4. Payments &amp; Billing</h2>
                <p>
                  Orders, invoicing, and applicable sales tax or VAT are processed securely by our
                  Merchant of Record (Dodo Payments or Polar.sh). License keys are delivered by email
                  immediately after checkout.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">5. Availability &amp; Liability</h2>
                <p>
                  {BRAND.name} is provided &ldquo;as is&rdquo; without warranties of any kind. Local
                  MP4 encoding relies on modern browser support for the WebCodecs API (Chrome, Edge,
                  Safari, and compatible Chromium browsers).
                </p>
              </section>
            </div>
          )}

          {doc === 'privacy' && (
            <div className="space-y-5 text-sm leading-relaxed text-slate-700">
              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">1. 100% Local Video Rendering</h2>
                <p>
                  All chart text, numbers, custom colors, and exported MP4 videos are processed and
                  encoded locally inside your browser. Your project content and exported clips are
                  never uploaded to our servers.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">2. Local Browser Storage</h2>
                <p>
                  We use your browser&apos;s <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs">localStorage</code>{' '}
                  strictly to auto-save your current workspace edits and store your verified Pro
                  license status on your device. You can clear this anytime via &ldquo;Reset
                  defaults&rdquo; or your browser settings.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">3. Payments &amp; License Verification</h2>
                <p>
                  When you purchase Pro, payment details and billing information are collected
                  directly by our Merchant of Record (Dodo Payments or Polar.sh). We never see or
                  store your credit card number. When you activate a license key, only the key is
                  sent to our verification endpoint to confirm active status.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">4. Privacy-Friendly Analytics</h2>
                <p>
                  We may collect anonymous, aggregate usage counts (such as which templates are
                  selected or how many clips are exported) to improve the product. We do not sell
                  personal data or run third-party ad trackers.
                </p>
              </section>
            </div>
          )}

          {doc === 'refunds' && (
            <div className="space-y-5 text-sm leading-relaxed text-slate-700">
              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">14-Day No-Questions-Asked Guarantee</h2>
                <p>
                  We want you to love {BRAND.name}. Because you can test all templates and export
                  unlimited 720p videos on the Free tier before upgrading, most buyers know right
                  away if it fits their workflow. Still, if you purchase a {BRAND.name} Founding Pass
                  or Pro plan and are not satisfied for any reason, you can request a full refund
                  within <strong>14 days of purchase</strong>.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">How to Request a Refund</h2>
                <p>
                  Email us at{' '}
                  <a
                    href={`mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(`${BRAND.name} Refund Request`)}`}
                    className="font-semibold text-orange-600 underline decoration-orange-300 underline-offset-2 hover:text-orange-700"
                  >
                    {BRAND.supportEmail}
                  </a>{' '}
                  with your purchase email or order ID. Approved refunds are processed back to your
                  original payment method via our Merchant of Record within 5–7 business days, and
                  the associated license key is deactivated.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950">Subscriptions</h2>
                <p>
                  If you choose a monthly plan, you can cancel anytime via your Merchant of Record
                  receipt/customer portal link so you will not be billed again for the next cycle.
                </p>
              </section>
            </div>
          )}

          {/* Contact Footer */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <span className="flex items-center gap-2 font-medium text-slate-800">
              <Mail className="h-4 w-4 text-orange-600" />
              <span>Questions or support?</span>
            </span>
            <a
              href={`mailto:${BRAND.supportEmail}`}
              className="font-mono font-semibold text-slate-950 hover:text-orange-600"
            >
              {BRAND.supportEmail}
            </a>
          </div>
        </article>
      </main>
    </div>
  );
}
