import { useCallback, useEffect, useState } from 'react';
import { EditorPanel, type InspectorTab } from './components/EditorPanel';
import { Header } from './components/Header';
import { LegalPage, type LegalDocId } from './components/LegalPage';
import { PreviewStage } from './components/PreviewStage';
import { UpgradeModal } from './components/UpgradeModal';
import { INITIAL_STUDIO_STATE, PRESETS } from './data/presets';
import { trackEvent } from './lib/analytics';
import {
  activateLicenseKey,
  extractCheckoutLicenseKeyFromUrl,
  readProEntitlement,
  saveProEntitlement,
  type ProEntitlement,
} from './lib/entitlements';
import {
  clearPersistedStudio,
  loadPersistedStudio,
  savePersistedStudio,
} from './lib/storage';
import type { PresetItem, StudioState, TemplateId } from './types/studio';

function resolveLegalDoc(pathname: string): LegalDocId | null {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/terms') return 'terms';
  if (clean === '/privacy') return 'privacy';
  if (clean === '/refunds') return 'refunds';
  return null;
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [initialStudio] = useState(() => loadPersistedStudio());
  const [state, setState] = useState<StudioState>(initialStudio.state);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialStudio.activePresetId
  );
  const [activeTab, setActiveTab] = useState<InspectorTab>('content');
  const [entitlement, setEntitlement] = useState<ProEntitlement>(() => readProEntitlement());
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [prefillLicenseKey, setPrefillLicenseKey] = useState('');
  const [prefillLicenseError, setPrefillLicenseError] = useState<string | null>(null);

  const navigateTo = useCallback((nextPath: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setPathname(nextPath);
  }, []);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Verify license key automatically when returning from Dodo/Polar checkout (?license_key=... or ?key=...)
  useEffect(() => {
    const returnedKey = extractCheckoutLicenseKeyFromUrl();
    if (!returnedKey) return;

    let cancelled = false;
    activateLicenseKey(returnedKey).then((res) => {
      if (cancelled) return;
      if (res.ok && res.entitlement) {
        setEntitlement(res.entitlement);
        trackEvent('license_activated', { plan: res.entitlement.plan, source: 'checkout_redirect' });
      } else {
        setPrefillLicenseKey(returnedKey);
        setPrefillLicenseError(res.error || 'Could not verify returned license key.');
        setUpgradeOpen(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    savePersistedStudio(state, activePresetId);
  }, [state, activePresetId]);

  const legalDoc = resolveLegalDoc(pathname);
  if (legalDoc) {
    return <LegalPage doc={legalDoc} onNavigate={navigateTo} />;
  }

  const handleSelectTemplate = (template: TemplateId) => {
    setState((prev) => ({ ...prev, template }));
    setActivePresetId((current) => {
      if (!current) return null;
      const preset = PRESETS.find((p) => p.id === current);
      return preset && preset.template === template ? current : null;
    });
    setActiveTab('content');
    trackEvent('template_switched', { template });
  };

  const handleLoadPreset = (preset: PresetItem) => {
    setActivePresetId(preset.id);
    setState((prev) => ({
      ...prev,
      template: preset.template,
      aspectRatio: preset.aspectRatio,
      paletteId: preset.paletteId,
      durationSec: preset.durationSec,
      customAccent: null,
      barShowdown: preset.barShowdown ?? prev.barShowdown,
      headToHead: preset.headToHead ?? prev.headToHead,
      stepExplainer: preset.stepExplainer ?? prev.stepExplainer,
    }));
    setActiveTab('content');
    trackEvent('preset_loaded', { presetId: preset.id, template: preset.template });
  };

  const handleResetStudio = () => {
    clearPersistedStudio();
    setState(INITIAL_STUDIO_STATE);
    setActivePresetId('swe-salaries');
    setActiveTab('content');
  };

  const handleOpenUpgrade = () => {
    setPrefillLicenseError(null);
    setUpgradeOpen(true);
    trackEvent('upgrade_clicked', { template: state.template, isPro: entitlement.isPro });
  };

  const handleRevertFree = () => {
    const freeState: ProEntitlement = { isPro: false, plan: 'free' };
    saveProEntitlement(freeState);
    setEntitlement(freeState);
    setState((prev) => ({ ...prev, customAccent: null }));
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900 lg:h-screen lg:overflow-hidden">
      <Header
        activePresetId={activePresetId}
        onLoadPreset={handleLoadPreset}
        onResetStudio={handleResetStudio}
        isPro={entitlement.isPro}
        onOpenUpgrade={handleOpenUpgrade}
      />

      <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[440px_minmax(0,1fr)]">
        <div className="order-2 flex border-t border-slate-200 bg-slate-100 lg:order-1 lg:min-h-0 lg:overflow-hidden lg:border-r lg:border-slate-300/80 lg:border-t-0">
          <EditorPanel
            state={state}
            onChange={setState}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onSelectTemplate={handleSelectTemplate}
            isPro={entitlement.isPro}
            onOpenUpgrade={handleOpenUpgrade}
          />
        </div>

        <div className="order-1 flex min-h-0 flex-col lg:order-2">
          <PreviewStage
            state={state}
            onChange={setState}
            isPro={entitlement.isPro}
            onOpenUpgrade={handleOpenUpgrade}
            onNavigateLegal={navigateTo}
          />
        </div>
      </main>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        entitlement={entitlement}
        initialKey={prefillLicenseKey}
        initialError={prefillLicenseError}
        onActivated={(next) => setEntitlement(next)}
        onRevertFree={handleRevertFree}
        onNavigateLegal={navigateTo}
      />
    </div>
  );
}
