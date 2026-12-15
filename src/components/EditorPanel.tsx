import {
  ArrowDownWideNarrow,
  Check,
  ChevronDown,
  Lock,
  Monitor,
  Plus,
  SlidersHorizontal,
  Smartphone,
  Trash2,
  Type,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { PALETTE_LIST, PALETTES } from '../config/brand';
import type {
  AspectRatio,
  BarItem,
  ExplainerStep,
  HeadToHeadMetric,
  MotionStyle,
  PaletteId,
  StudioState,
  TemplateId,
} from '../types/studio';
import { TemplateMiniPreview } from './TemplateMiniPreview';

export type InspectorTab = 'content' | 'style';

interface EditorPanelProps {
  state: StudioState;
  onChange: (updater: (prev: StudioState) => StudioState) => void;
  activeTab: InspectorTab;
  onSelectTab: (tab: InspectorTab) => void;
  onSelectTemplate: (template: TemplateId) => void;
  isPro: boolean;
  onOpenUpgrade: () => void;
}

const DURATION_CHIPS = [6, 8, 10, 12];

const MOTION_STYLES: { id: MotionStyle; label: string; caption: string }[] = [
  { id: 'snappy', label: 'Snappy', caption: 'Punchy Reels' },
  { id: 'smooth', label: 'Smooth', caption: 'Editorial' },
  { id: 'bouncy', label: 'Bouncy', caption: 'Spring pop' },
];

const TEMPLATE_TILES: {
  id: TemplateId;
  label: string;
  accent: string;
  accentSecondary: string;
}[] = [
  {
    id: 'bar-showdown',
    label: 'Bar Showdown',
    accent: '#6366F1',
    accentSecondary: '#22D3EE',
  },
  {
    id: 'head-to-head',
    label: 'Head-to-Head',
    accent: '#F59E0B',
    accentSecondary: '#38BDF8',
  },
  {
    id: 'step-explainer',
    label: 'Step Explainer',
    accent: '#F43F5E',
    accentSecondary: '#38BDF8',
  },
];

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

// Note: Intentionally excludes width utilities (like w-full) so flex-1 / w-20 / w-14 always work reliably.
const INPUT_BASE =
  'rounded-lg border border-slate-300/90 bg-white px-2.5 py-1.5 text-[13px] font-medium text-slate-900 placeholder:text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/15';

export function EditorPanel({
  state,
  onChange,
  activeTab,
  onSelectTab,
  onSelectTemplate,
  isPro,
  onOpenUpgrade,
}: EditorPanelProps) {
  const activePalette = PALETTES[state.paletteId];
  const effectiveAccent = state.customAccent || activePalette.accent;

  const setAspectRatio = (aspectRatio: AspectRatio) =>
    onChange((prev) => ({ ...prev, aspectRatio }));

  const setPalette = (paletteId: PaletteId) =>
    onChange((prev) => ({ ...prev, paletteId, customAccent: null }));

  const setDuration = (durationSec: number) =>
    onChange((prev) => ({ ...prev, durationSec }));

  const setMotionStyle = (motionStyle: MotionStyle) =>
    onChange((prev) => ({ ...prev, motionStyle }));

  return (
    <aside className="flex h-full w-full flex-col bg-slate-100 text-slate-900">
      {/* Pinned Top Dock: Compact 3-Column Visual Template Strip + Clean 2-Tab Toggle */}
      <div className="shrink-0 border-b border-slate-200 bg-white px-3.5 pb-2.5 pt-2.5">
        <div className="mb-2 grid grid-cols-3 gap-2" role="tablist" aria-label="Motion templates">
          {TEMPLATE_TILES.map((tpl) => {
            const selected = state.template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectTemplate(tpl.id)}
                className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all ${
                  selected
                    ? 'border-orange-500 bg-orange-50/40 shadow-[0_3px_12px_-3px_rgba(234,88,12,0.28)] ring-1 ring-orange-500/25'
                    : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="relative h-[48px] w-full overflow-hidden bg-[#0A0F1C] p-1.5">
                  <TemplateMiniPreview
                    template={tpl.id}
                    accent={tpl.accent}
                    accentSecondary={tpl.accentSecondary}
                    compact
                  />
                  {selected && (
                    <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-orange-600 text-white shadow-xs">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
                <div className="px-2 py-1 text-center">
                  <span
                    className={`block truncate text-[11px] font-bold tracking-tight ${
                      selected ? 'text-orange-950' : 'text-slate-700 group-hover:text-slate-950'
                    }`}
                  >
                    {tpl.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid w-full grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-0.5">
          <button
            type="button"
            onClick={() => onSelectTab('content')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
              activeTab === 'content'
                ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/8'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Type
              className={`h-3.5 w-3.5 ${activeTab === 'content' ? 'text-orange-600' : 'text-slate-400'}`}
            />
            <span>Content</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('style')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
              activeTab === 'style'
                ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/8'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <SlidersHorizontal
              className={`h-3.5 w-3.5 ${activeTab === 'style' ? 'text-orange-600' : 'text-slate-400'}`}
            />
            <span>Timing &amp; Brand</span>
          </button>
        </div>
      </div>

      {/* Full-Height Scrollable Tinted Architect Canvas (No Redundant Bottom Bar) */}
      <div className="flex-1 overflow-y-auto p-3.5">
        {activeTab === 'content' ? (
          <div>
            {state.template === 'bar-showdown' && (
              <BarShowdownEditor
                state={state}
                onChange={onChange}
                accentColor={effectiveAccent}
              />
            )}
            {state.template === 'head-to-head' && (
              <HeadToHeadEditor
                state={state}
                onChange={onChange}
                leftColor={effectiveAccent}
                rightColor={activePalette.accentSecondary}
              />
            )}
            {state.template === 'step-explainer' && (
              <StepExplainerEditor state={state} onChange={onChange} />
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {/* Card 1: Motion Feel */}
            <SectionCard title="Motion feel" subtitle="Applies across all 3 templates">
              <div className="grid grid-cols-3 gap-2">
                {MOTION_STYLES.map((m) => {
                  const active = (state.motionStyle || 'smooth') === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMotionStyle(m.id)}
                      className={`flex flex-col items-center rounded-xl border px-2 py-2 text-center transition-all ${
                        active
                          ? 'border-orange-500 bg-orange-50/50 text-slate-950 ring-1 ring-orange-500/25'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <span className="text-xs font-bold">{m.label}</span>
                      <span className="mt-0.5 text-[10px] font-medium text-slate-500">
                        {m.caption}
                      </span>
                    </button>
                  );
                })}
              </div>
            </SectionCard>

            {/* Card 2: Duration */}
            <SectionCard title="Clip duration" badge={`${state.durationSec.toFixed(1)}s`}>
              <div className="mb-3 grid grid-cols-4 gap-1.5">
                {DURATION_CHIPS.map((sec) => {
                  const active = state.durationSec === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDuration(sec)}
                      className={`rounded-lg border py-1.5 font-mono text-xs font-semibold transition-all ${
                        active
                          ? 'border-slate-950 bg-slate-950 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      {sec}s
                    </button>
                  );
                })}
              </div>
              <input
                id="duration-slider"
                type="range"
                min={5}
                max={15}
                step={1}
                value={state.durationSec}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="studio-range w-full"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[10px] font-medium text-slate-500">
                <span>5s snappy</span>
                <span>10s standard</span>
                <span>15s hold</span>
              </div>
            </SectionCard>

            {/* Card 3: Video Theme & Custom Brand Accent */}
            <SectionCard title="Video theme & brand" subtitle="4 dark studio + 1 light editorial paper">
              <div className="grid grid-cols-2 gap-2.5">
                {PALETTE_LIST.map((p) => {
                  const selected = state.paletteId === p.id && !state.customAccent;
                  const isLightCard = Boolean(p.isLight);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPalette(p.id)}
                      className={`group flex flex-col gap-2 rounded-xl border p-2.5 text-left transition-all ${
                        isLightCard ? 'col-span-2' : ''
                      } ${
                        selected
                          ? 'border-orange-500 bg-orange-50/40 ring-1 ring-orange-500/30'
                          : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <div
                        className={`flex h-8 w-full items-end gap-1.5 rounded-lg border p-1.5 ${
                          isLightCard ? 'border-slate-300/90' : 'border-black/10'
                        }`}
                        style={{
                          background: `linear-gradient(180deg, ${p.bgTop}, ${p.bgBottom})`,
                        }}
                      >
                        <span
                          className="h-2 flex-1 rounded-full"
                          style={{ backgroundColor: p.accent }}
                        />
                        <span
                          className="h-2 flex-1 rounded-full"
                          style={{ backgroundColor: p.accentSecondary }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-slate-900">
                          {p.name}
                        </span>
                        {isLightCard && (
                          <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-slate-700">
                            Light
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Pro Custom Accent */}
              <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  {!isPro && <Lock className="h-3.5 w-3.5 text-slate-500" />}
                  <span>Custom brand accent</span>
                </div>
                {isPro ? (
                  <div className="flex items-center gap-2">
                    {state.customAccent && (
                      <button
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, customAccent: null }))}
                        className="text-xs font-semibold text-slate-500 transition hover:text-slate-950"
                      >
                        Reset
                      </button>
                    )}
                    <input
                      type="color"
                      aria-label="Custom brand accent color"
                      value={state.customAccent || '#EA580C'}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, customAccent: e.target.value }))
                      }
                      className="h-6 w-8 cursor-pointer rounded border border-slate-300 bg-white"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenUpgrade}
                    className="rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-800 transition hover:bg-orange-100"
                  >
                    Unlock Pro
                  </button>
                )}
              </div>
            </SectionCard>

            {/* Card 3: Frame Format */}
            <SectionCard
              title="Frame format"
              badge={isPro ? '1080p · 60fps' : '720p · 30fps'}
            >
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAspectRatio('9:16')}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    state.aspectRatio === '9:16'
                      ? 'border-slate-950 bg-slate-950 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <Smartphone
                    className={`h-4 w-4 shrink-0 ${
                      state.aspectRatio === '9:16' ? 'text-orange-400' : 'text-slate-500'
                    }`}
                  />
                  <div>
                    <div className="font-mono text-xs font-bold">9:16</div>
                    <div
                      className={`text-[11px] ${
                        state.aspectRatio === '9:16' ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      Reels / Shorts
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setAspectRatio('16:9')}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    state.aspectRatio === '16:9'
                      ? 'border-slate-950 bg-slate-950 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <Monitor
                    className={`h-4 w-4 shrink-0 ${
                      state.aspectRatio === '16:9' ? 'text-orange-400' : 'text-slate-500'
                    }`}
                  />
                  <div>
                    <div className="font-mono text-xs font-bold">16:9</div>
                    <div
                      className={`text-[11px] ${
                        state.aspectRatio === '16:9' ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      YouTube / X
                    </div>
                  </div>
                </button>
              </div>
            </SectionCard>
          </div>
        )}
      </div>
    </aside>
  );
}

function MoreLabelsToggle({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={`flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
        open
          ? 'border-slate-300 bg-slate-100 text-slate-900'
          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-900'
      }`}
    >
      <span>More labels</span>
      <ChevronDown
        className={`h-3 w-3 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
      />
    </button>
  );
}

function SectionCard({
  title,
  subtitle,
  badge,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200/95 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-xs font-bold tracking-tight text-slate-900">{title}</h2>
          {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {badge && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
              {badge}
            </span>
          )}
          {action}
        </div>
      </div>
      {children}
    </section>
  );
}

function BarShowdownEditor({
  state,
  onChange,
  accentColor,
}: {
  state: StudioState;
  onChange: (updater: (prev: StudioState) => StudioState) => void;
  accentColor: string;
}) {
  const [showMoreLabels, setShowMoreLabels] = useState(false);
  const cfg = state.barShowdown;
  const maxVal = Math.max(1, ...cfg.items.map((item) => Math.max(0, Number(item.value) || 0)));

  const updateField = <K extends keyof typeof cfg>(key: K, value: (typeof cfg)[K]) => {
    onChange((prev) => ({
      ...prev,
      barShowdown: { ...prev.barShowdown, [key]: value },
    }));
  };

  const updateItem = (id: string, patch: Partial<BarItem>) => {
    updateField(
      'items',
      cfg.items.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const addItem = () => {
    if (cfg.items.length >= 6) return;
    updateField('items', [
      ...cfg.items,
      { id: makeId('bar'), label: 'New Entry', sublabel: '', value: 50 },
    ]);
  };

  const sortDescending = () => {
    const sorted = [...cfg.items]
      .sort((a, b) => (Number(b.value) || 0) - (Number(a.value) || 0))
      .map((item, idx) => ({ ...item, highlight: idx === 0 }));
    updateField('items', sorted);
  };

  const removeItem = (id: string) => {
    if (cfg.items.length <= 2) return;
    updateField(
      'items',
      cfg.items.filter((item) => item.id !== id)
    );
  };

  return (
    <div className="space-y-3">
      {/* Card 1: Compact Title & Hook */}
      <SectionCard
        title="Title & hook"
        action={
          <MoreLabelsToggle
            open={showMoreLabels}
            onToggle={() => setShowMoreLabels((v) => !v)}
          />
        }
      >
        <div className="space-y-2">
          <Field label="Headline" value={cfg.title} onChange={(v) => updateField('title', v)} />
          {showMoreLabels && (
            <div className="space-y-2 border-t border-slate-100 pt-2">
              <Field
                label="Subtitle"
                value={cfg.subtitle}
                onChange={(v) => updateField('subtitle', v)}
              />
              <Field
                label="Top kicker"
                value={cfg.kicker}
                onChange={(v) => updateField('kicker', v)}
              />
            </div>
          )}
        </div>
      </SectionCard>

      {/* Card 2: Chart Data — Immediately Visible Above the Fold */}
      <SectionCard
        title="Chart data"
        badge={`${cfg.items.length}/6`}
        action={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={sortDescending}
              title="Sort bars from highest to lowest"
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-white hover:text-slate-950"
            >
              <ArrowDownWideNarrow className="h-3.5 w-3.5" />
              <span>Sort</span>
            </button>
            <button
              type="button"
              disabled={cfg.items.length >= 6}
              onClick={addItem}
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        }
      >
        <div className="space-y-2">
          {cfg.items.map((item, idx) => {
            const pct = Math.max(6, Math.min(100, ((Number(item.value) || 0) / maxVal) * 100));
            const formattedVal = `${cfg.prefix}${(Number(item.value) || 0).toFixed(cfg.decimals)}${cfg.suffix}`;
            const isLeader = idx === 0;
            return (
              <div
                key={item.id}
                className={`space-y-1.5 rounded-xl border p-2.5 transition-colors ${
                  isLeader
                    ? 'border-orange-200/90 bg-orange-50/35'
                    : 'border-slate-200/90 bg-slate-50/80 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold ${
                      isLeader
                        ? 'bg-orange-600 text-white shadow-2xs'
                        : 'border border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => updateItem(item.id, { label: e.target.value })}
                    placeholder="Entry label"
                    className={`${INPUT_BASE} min-w-0 flex-1 py-1`}
                  />
                  <input
                    type="number"
                    step="any"
                    value={item.value}
                    onChange={(e) => updateItem(item.id, { value: Number(e.target.value) || 0 })}
                    aria-label="Bar value"
                    className={`${INPUT_BASE} w-20 shrink-0 py-1 text-right font-mono`}
                  />
                  <button
                    type="button"
                    disabled={cfg.items.length <= 2}
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove bar"
                    className="shrink-0 rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Live Proportional Micro-Bar + Inline Formatted Preview */}
                <div className="flex items-center gap-2 pl-8">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/90">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isLeader ? accentColor : '#64748B',
                      }}
                    />
                  </div>
                  <span className="shrink-0 rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                    {formattedVal}
                  </span>
                </div>

                <input
                  type="text"
                  value={item.sublabel || ''}
                  onChange={(e) => updateItem(item.id, { sublabel: e.target.value })}
                  placeholder="Optional sublabel (e.g. Bay Area / NYC)"
                  className={`${INPUT_BASE} w-full py-1 text-xs font-normal text-slate-600`}
                />
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* Card 3: Units & Source */}
      <SectionCard title="Units & source" subtitle="Number formatting and footer credit">
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <Field label="Prefix" value={cfg.prefix} onChange={(v) => updateField('prefix', v)} />
            <Field label="Suffix" value={cfg.suffix} onChange={(v) => updateField('suffix', v)} />
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Decimals
              </label>
              <input
                type="number"
                min={0}
                max={2}
                value={cfg.decimals}
                onChange={(e) => updateField('decimals', Number(e.target.value) || 0)}
                className={`${INPUT_BASE} w-full font-mono`}
              />
            </div>
          </div>
          <Field
            label="Source note"
            value={cfg.source}
            onChange={(v) => updateField('source', v)}
          />
        </div>
      </SectionCard>
    </div>
  );
}

function HeadToHeadEditor({
  state,
  onChange,
  leftColor,
  rightColor,
}: {
  state: StudioState;
  onChange: (updater: (prev: StudioState) => StudioState) => void;
  leftColor: string;
  rightColor: string;
}) {
  const [showMoreLabels, setShowMoreLabels] = useState(false);
  const cfg = state.headToHead;

  const updateField = <K extends keyof typeof cfg>(key: K, value: (typeof cfg)[K]) => {
    onChange((prev) => ({
      ...prev,
      headToHead: { ...prev.headToHead, [key]: value },
    }));
  };

  const updateMetric = (id: string, patch: Partial<HeadToHeadMetric>) => {
    updateField(
      'metrics',
      cfg.metrics.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
  };

  const addMetric = () => {
    if (cfg.metrics.length >= 5) return;
    updateField('metrics', [
      ...cfg.metrics,
      {
        id: makeId('h2h'),
        label: 'New Metric',
        leftDisplay: '80%',
        rightDisplay: '50%',
        leftScore: 80,
        rightScore: 50,
        winner: 'left',
      },
    ]);
  };

  const removeMetric = (id: string) => {
    if (cfg.metrics.length <= 2) return;
    updateField(
      'metrics',
      cfg.metrics.filter((m) => m.id !== id)
    );
  };

  return (
    <div className="space-y-3">
      {/* Card 1: Compact Title & Contenders (Subtitles + Kicker tucked cleanly under More labels) */}
      <SectionCard
        title="Title & contenders"
        action={
          <MoreLabelsToggle
            open={showMoreLabels}
            onToggle={() => setShowMoreLabels((v) => !v)}
          />
        }
      >
        <div className="space-y-2">
          <Field label="Headline" value={cfg.title} onChange={(v) => updateField('title', v)} />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: leftColor }} />
                Left contender
              </label>
              <input
                type="text"
                value={cfg.leftName}
                onChange={(e) => updateField('leftName', e.target.value)}
                className={`${INPUT_BASE} w-full`}
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: rightColor }} />
                Right contender
              </label>
              <input
                type="text"
                value={cfg.rightName}
                onChange={(e) => updateField('rightName', e.target.value)}
                className={`${INPUT_BASE} w-full`}
              />
            </div>
          </div>

          {showMoreLabels && (
            <div className="space-y-2 border-t border-slate-100 pt-2">
              <div className="grid grid-cols-2 gap-2">
                <Field
                  label="Left subtitle"
                  value={cfg.leftTag}
                  onChange={(v) => updateField('leftTag', v)}
                />
                <Field
                  label="Right subtitle"
                  value={cfg.rightTag}
                  onChange={(v) => updateField('rightTag', v)}
                />
              </div>
              <Field
                label="Top kicker"
                value={cfg.kicker}
                onChange={(v) => updateField('kicker', v)}
              />
            </div>
          )}
        </div>
      </SectionCard>

      {/* Card 2: Comparison Metrics — Now Clearly Visible Above the Fold */}
      <SectionCard
        title="Comparison metrics"
        badge={`${cfg.metrics.length}/5`}
        action={
          <button
            type="button"
            disabled={cfg.metrics.length >= 5}
            onClick={addMetric}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            Add row
          </button>
        }
      >
        <div className="space-y-2.5">
          {cfg.metrics.map((m) => (
            <div
              key={m.id}
              className="space-y-2 rounded-xl border border-slate-200/90 bg-slate-50/80 p-2.5"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={m.label}
                  onChange={(e) => updateMetric(m.id, { label: e.target.value })}
                  placeholder="Metric name"
                  className={`${INPUT_BASE} min-w-0 flex-1 py-1`}
                />
                <select
                  aria-label="Row winner"
                  value={m.winner}
                  onChange={(e) =>
                    updateMetric(m.id, { winner: e.target.value as 'left' | 'right' | 'tie' })
                  }
                  className="shrink-0 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:border-slate-900 focus:outline-none"
                >
                  <option value="left">Left wins</option>
                  <option value="right">Right wins</option>
                  <option value="tie">Tie</option>
                </select>
                <button
                  type="button"
                  disabled={cfg.metrics.length <= 2}
                  onClick={() => removeMetric(m.id)}
                  aria-label="Remove metric"
                  className="shrink-0 rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500">
                    <span className="flex items-center gap-1 truncate">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: leftColor }}
                      />
                      <span className="truncate">{cfg.leftName || 'Left'}</span>
                    </span>
                    <span className="font-mono text-slate-600">{m.leftScore}%</span>
                  </div>
                  <input
                    type="text"
                    value={m.leftDisplay}
                    onChange={(e) => updateMetric(m.id, { leftDisplay: e.target.value })}
                    placeholder="Left value"
                    className={`${INPUT_BASE} w-full py-1 font-mono`}
                  />
                  <input
                    type="range"
                    aria-label="Left bar strength"
                    min={10}
                    max={100}
                    value={m.leftScore}
                    onChange={(e) => updateMetric(m.id, { leftScore: Number(e.target.value) })}
                    className="studio-range w-full"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500">
                    <span className="flex items-center gap-1 truncate">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: rightColor }}
                      />
                      <span className="truncate">{cfg.rightName || 'Right'}</span>
                    </span>
                    <span className="font-mono text-slate-600">{m.rightScore}%</span>
                  </div>
                  <input
                    type="text"
                    value={m.rightDisplay}
                    onChange={(e) => updateMetric(m.id, { rightDisplay: e.target.value })}
                    placeholder="Right value"
                    className={`${INPUT_BASE} w-full py-1 font-mono`}
                  />
                  <input
                    type="range"
                    aria-label="Right bar strength"
                    min={10}
                    max={100}
                    value={m.rightScore}
                    onChange={(e) => updateMetric(m.id, { rightScore: Number(e.target.value) })}
                    className="studio-range w-full"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Card 3: Verdict & Source */}
      <SectionCard title="Verdict & source" subtitle="Closing takeaway and attribution">
        <div className="space-y-2.5">
          <Field
            label="Verdict banner"
            value={cfg.verdict}
            onChange={(v) => updateField('verdict', v)}
          />
          <Field
            label="Source note"
            value={cfg.source}
            onChange={(v) => updateField('source', v)}
          />
        </div>
      </SectionCard>
    </div>
  );
}

function StepExplainerEditor({
  state,
  onChange,
}: {
  state: StudioState;
  onChange: (updater: (prev: StudioState) => StudioState) => void;
}) {
  const [showMoreLabels, setShowMoreLabels] = useState(false);
  const cfg = state.stepExplainer;

  const updateField = <K extends keyof typeof cfg>(key: K, value: (typeof cfg)[K]) => {
    onChange((prev) => ({
      ...prev,
      stepExplainer: { ...prev.stepExplainer, [key]: value },
    }));
  };

  const updateStep = (id: string, patch: Partial<ExplainerStep>) => {
    updateField(
      'steps',
      cfg.steps.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  };

  const addStep = () => {
    if (cfg.steps.length >= 5) return;
    const nextNum = String(cfg.steps.length + 1).padStart(2, '0');
    updateField('steps', [
      ...cfg.steps,
      {
        id: makeId('step'),
        badge: nextNum,
        heading: 'New Step',
        detail: 'Explain the key takeaway in one crisp line.',
      },
    ]);
  };

  const removeStep = (id: string) => {
    if (cfg.steps.length <= 2) return;
    updateField(
      'steps',
      cfg.steps.filter((s) => s.id !== id)
    );
  };

  return (
    <div className="space-y-3">
      {/* Card 1: Compact Title & Hook */}
      <SectionCard
        title="Title & hook"
        action={
          <MoreLabelsToggle
            open={showMoreLabels}
            onToggle={() => setShowMoreLabels((v) => !v)}
          />
        }
      >
        <div className="space-y-2">
          <Field label="Headline" value={cfg.title} onChange={(v) => updateField('title', v)} />
          {showMoreLabels && (
            <div className="space-y-2 border-t border-slate-100 pt-2">
              <Field
                label="Subtitle"
                value={cfg.subtitle}
                onChange={(v) => updateField('subtitle', v)}
              />
              <Field
                label="Top kicker"
                value={cfg.kicker}
                onChange={(v) => updateField('kicker', v)}
              />
            </div>
          )}
        </div>
      </SectionCard>

      {/* Card 2: Sequence Steps */}
      <SectionCard
        title="Sequence steps"
        badge={`${cfg.steps.length}/5`}
        action={
          <button
            type="button"
            disabled={cfg.steps.length >= 5}
            onClick={addStep}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            Add step
          </button>
        }
      >
        <div className="space-y-2">
          {cfg.steps.map((step, idx) => (
            <div
              key={step.id}
              className={`space-y-1.5 rounded-xl border p-2.5 ${
                idx === 0
                  ? 'border-orange-200/90 bg-orange-50/35'
                  : 'border-slate-200/90 bg-slate-50/80'
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={step.badge}
                  onChange={(e) => updateStep(step.id, { badge: e.target.value })}
                  aria-label="Step badge"
                  className={`${INPUT_BASE} w-14 shrink-0 py-1 text-center font-mono font-bold`}
                />
                <input
                  type="text"
                  value={step.heading}
                  onChange={(e) => updateStep(step.id, { heading: e.target.value })}
                  placeholder="Step heading"
                  className={`${INPUT_BASE} min-w-0 flex-1 py-1`}
                />
                <button
                  type="button"
                  disabled={cfg.steps.length <= 2}
                  onClick={() => removeStep(step.id)}
                  aria-label="Remove step"
                  className="shrink-0 rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={step.detail}
                onChange={(e) => updateStep(step.id, { detail: e.target.value })}
                placeholder="Short crisp explanation"
                className={`${INPUT_BASE} w-full resize-none py-1.5 text-xs font-normal text-slate-700`}
              />
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Card 3: Callout & Source */}
      <SectionCard title="Callout & source" subtitle="Closing CTA and attribution">
        <div className="space-y-2.5">
          <Field
            label="Footer callout"
            value={cfg.footerCallout}
            onChange={(v) => updateField('footerCallout', v)}
          />
          <Field
            label="Source note"
            value={cfg.source}
            onChange={(v) => updateField('source', v)}
          />
        </div>
      </SectionCard>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-semibold text-slate-600">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${INPUT_BASE} w-full`}
      />
    </div>
  );
}
