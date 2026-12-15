import { useEffect, useState } from 'react';
import { EditorPanel, type InspectorTab } from './components/EditorPanel';
import { Header } from './components/Header';
import { PreviewStage } from './components/PreviewStage';
import { UpgradeModal } from './components/UpgradeModal';
import { INITIAL_STUDIO_STATE, PRESETS } from './data/presets';
import { trackEvent } from './lib/analytics';
import {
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

export default function App() {
  const [initialStudio] = useState(() => loadPersistedStudio());
  const [state, setState] = useState<StudioState>(initialStudio.state);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialStudio.activePresetId
  );
  const [activeTab, setActiveTab] = useState<InspectorTab>('content');
  const [entitlement, setEntitlement] = useState<ProEntitlement>(() => readProEntitlement());
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  useEffect(() => {
    savePersistedStudio(state, activePresetId);
  }, [state, activePresetId]);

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
          />
        </div>
      </main>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        entitlement={entitlement}
        onActivated={(next) => setEntitlement(next)}
        onRevertFree={handleRevertFree}
      />
    </div>
  );
}
