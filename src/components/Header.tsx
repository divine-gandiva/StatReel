import { Check, ChevronDown, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BRAND, PALETTES } from '../config/brand';
import { PRESETS } from '../data/presets';
import type { PresetItem } from '../types/studio';
import { TemplateMiniPreview } from './TemplateMiniPreview';

interface HeaderProps {
  activePresetId: string | null;
  onLoadPreset: (preset: PresetItem) => void;
  onResetStudio: () => void;
  isPro: boolean;
  onOpenUpgrade: () => void;
}

export function Header({
  activePresetId,
  onLoadPreset,
  onResetStudio,
  isPro,
  onOpenUpgrade,
}: HeaderProps) {
  const [examplesOpen, setExamplesOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const activePreset = activePresetId
    ? PRESETS.find((p) => p.id === activePresetId) ?? null
    : null;
  const activePresetPalette = activePreset ? PALETTES[activePreset.paletteId] : null;

  useEffect(() => {
    if (!examplesOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setExamplesOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExamplesOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [examplesOpen]);

  return (
    <header className="sticky top-0 z-30 flex h-13 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      {/* Brand Mark */}
      <div className="flex items-center gap-2.5">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 shadow-xs"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4 text-white"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="2.5" y="10.5" width="3.5" height="7" rx="1" fill="currentColor" opacity="0.45" />
            <rect x="8.25" y="6.5" width="3.5" height="11" rx="1" fill="currentColor" opacity="0.82" />
            <rect x="14" y="2.5" width="3.5" height="15" rx="1" fill="#F97316" />
          </svg>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-[15px] font-bold tracking-tight text-slate-950">
            {BRAND.name}
          </span>
          <span className="hidden rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-slate-600 sm:inline">
            Studio
          </span>
        </div>
      </div>

      {/* Centered Inviting Examples Gallery Trigger + Unclipped 2x2 Dark Visual Popover */}
      <div className="relative" ref={popoverRef}>
        <button
          type="button"
          onClick={() => setExamplesOpen((open) => !open)}
          aria-expanded={examplesOpen}
          aria-haspopup="menu"
          className={`flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-all ${
            examplesOpen
              ? 'border-orange-400 bg-orange-50/70 text-slate-950 shadow-xs ring-2 ring-orange-500/15'
              : 'border-slate-200 bg-slate-50/90 text-slate-800 hover:border-slate-300 hover:bg-white hover:text-slate-950'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-orange-600" />
          <span className={activePreset ? 'text-slate-500' : 'text-slate-900'}>Examples</span>
          {activePreset && activePresetPalette && (
            <>
              <span
                className="hidden h-3.5 w-px bg-slate-300/80 sm:inline-block"
                aria-hidden="true"
              />
              <span
                className="hidden h-2 w-2 shrink-0 rounded-full sm:inline-block"
                style={{ backgroundColor: activePresetPalette.accent }}
              />
              <span className="hidden max-w-[170px] truncate font-semibold text-slate-950 sm:inline">
                {activePreset.name}
              </span>
            </>
          )}
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform duration-150 ${
              examplesOpen ? 'rotate-180 text-orange-600' : ''
            }`}
          />
        </button>

        {examplesOpen && (
          <div
            role="menu"
            className="absolute left-1/2 mt-2 w-[340px] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.22)] ring-1 ring-slate-950/5 sm:w-[440px]"
          >
            <div className="mb-2.5 flex items-center justify-between px-0.5">
              <div>
                <div className="text-xs font-bold text-slate-950">Starter Examples</div>
                <div className="text-[11px] text-slate-500">
                  Load a ready-made clip and edit any number live
                </div>
              </div>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                {PRESETS.length} clips
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {PRESETS.map((preset) => {
                const palette = PALETTES[preset.paletteId];
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onLoadPreset(preset);
                      setExamplesOpen(false);
                    }}
                    className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/30 ring-2 ring-orange-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    <div
                      className="relative h-20 w-full overflow-hidden border-b border-black/10 p-2"
                      style={{
                        background: `linear-gradient(155deg, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
                      }}
                    >
                      <TemplateMiniPreview
                        template={preset.template}
                        accent={palette.accent}
                        accentSecondary={palette.accentSecondary}
                      />
                      <span className="absolute right-1.5 top-1.5 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white backdrop-blur-xs">
                        {preset.aspectRatio}
                      </span>
                      {isSelected && (
                        <span className="absolute left-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-white shadow-xs">
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        </span>
                      )}
                    </div>

                    <div className="p-2.5">
                      <div className="line-clamp-1 text-xs font-bold text-slate-950">
                        {preset.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: palette.accent }}
                        />
                        <span className="truncate font-mono text-[10px] font-medium text-slate-500">
                          {preset.badge.split('·')[0].trim()}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Auto-Save Status + Reset Action */}
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Edits auto-saved locally
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetStudio();
                  setExamplesOpen(false);
                }}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-white hover:text-slate-950"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset defaults</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Status: Pro / Upgrade */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenUpgrade}
          className={`flex h-8.5 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
            isPro
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              : 'border-orange-200 bg-orange-50 text-orange-800 hover:border-orange-300 hover:bg-orange-100'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isPro ? 'bg-emerald-600' : 'bg-orange-600'
            }`}
          />
          <span>{isPro ? 'Pro Active' : 'Upgrade Pro'}</span>
        </button>
      </div>
    </header>
  );
}
