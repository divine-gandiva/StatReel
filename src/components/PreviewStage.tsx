import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Loader2,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Smartphone,
  Square,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND, PALETTE_LIST } from '../config/brand';
import { drawFrame } from '../engine/drawFrame';
import {
  checkMp4ExportSupport,
  exportClipToMp4,
  getExportDimensions,
  triggerBlobDownload,
} from '../engine/exportMp4';
import { trackEvent } from '../lib/analytics';
import type {
  AspectRatio,
  ExportProgress,
  PaletteId,
  StudioState,
  TemplateId,
} from '../types/studio';

interface PreviewStageProps {
  state: StudioState;
  onChange: (updater: (prev: StudioState) => StudioState) => void;
  isPro: boolean;
  onOpenUpgrade: () => void;
  onNavigateLegal: (path: string) => void;
}

const TEMPLATE_LABELS: Record<TemplateId, string> = {
  'bar-showdown': 'Bar Showdown',
  'head-to-head': 'Head-to-Head',
  'step-explainer': 'Step Explainer',
};

function getMotionPhases(template: TemplateId) {
  if (template === 'head-to-head') {
    return [
      { id: 'hook', label: 'Intro', startPct: 0, endPct: 14 },
      { id: 'animate', label: 'Duel Rows', startPct: 14, endPct: 68 },
      { id: 'hold', label: 'Verdict', startPct: 68, endPct: 100 },
    ] as const;
  }
  if (template === 'step-explainer') {
    return [
      { id: 'hook', label: 'Hook', startPct: 0, endPct: 12 },
      { id: 'animate', label: 'Step Sequence', startPct: 12, endPct: 72 },
      { id: 'hold', label: 'Summary', startPct: 72, endPct: 100 },
    ] as const;
  }
  return [
    { id: 'hook', label: 'Hook', startPct: 0, endPct: 14 },
    { id: 'animate', label: 'Bar Race', startPct: 14, endPct: 72 },
    { id: 'hold', label: 'Hold', startPct: 72, endPct: 100 },
  ] as const;
}

export function PreviewStage({
  state,
  onChange,
  isPro,
  onOpenUpgrade,
  onNavigateLegal,
}: PreviewStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number | null>(null);
  const currentTimeRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [supportWarning, setSupportWarning] = useState<string | null>(null);

  const isPortrait = state.aspectRatio === '9:16';
  const previewWidth = isPortrait ? 720 : 1280;
  const previewHeight = isPortrait ? 1280 : 720;
  const exportDims = getExportDimensions(state, isPro);
  const progressPct =
    state.durationSec > 0 ? Math.min(100, (currentTime / state.durationSec) * 100) : 0;
  const motionPhases = getMotionPhases(state.template);

  useEffect(() => {
    let mounted = true;
    checkMp4ExportSupport().then((res) => {
      if (mounted && !res.supported) {
        setSupportWarning(
          'MP4 export needs desktop Chrome, Edge, or Safari with WebCodecs — you can still edit & preview here.'
        );
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (currentTimeRef.current > state.durationSec) {
      currentTimeRef.current = 0;
      setCurrentTime(0);
    }
  }, [state.durationSec]);

  const paintFrameAt = useCallback(
    (t: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      drawFrame(ctx, state, t, {
        width: previewWidth,
        height: previewHeight,
        showWatermark: !isPro,
        watermarkText: `${BRAND.watermarkPrefix}${BRAND.domain}`,
      });
    },
    [state, isPro, previewWidth, previewHeight]
  );

  // Deterministic preview rendering loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = previewWidth;
    canvas.height = previewHeight;

    paintFrameAt(currentTimeRef.current);

    if (!isPlaying) {
      lastFrameTsRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameTsRef.current === null) {
        lastFrameTsRef.current = now;
      }
      const deltaSec = (now - lastFrameTsRef.current) / 1000;
      lastFrameTsRef.current = now;

      let nextTime = currentTimeRef.current + Math.min(deltaSec, 0.1);
      if (nextTime >= state.durationSec) {
        nextTime = 0;
      }
      currentTimeRef.current = nextTime;
      paintFrameAt(nextTime);
      setCurrentTime(nextTime);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      lastFrameTsRef.current = null;
    };
  }, [state, isPro, isPlaying, previewWidth, previewHeight, paintFrameAt]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev) {
        trackEvent('preview_played', {
          template: state.template,
          aspectRatio: state.aspectRatio,
        });
      }
      return !prev;
    });
  }, [state.template, state.aspectRatio]);

  const handleRestart = useCallback(() => {
    currentTimeRef.current = 0;
    setCurrentTime(0);
    setIsPlaying(true);
    trackEvent('preview_played', {
      template: state.template,
      aspectRatio: state.aspectRatio,
      restart: true,
    });
  }, [state.template, state.aspectRatio]);

  const handleScrub = useCallback(
    (nextSec: number) => {
      const clamped = Math.max(0, Math.min(state.durationSec, nextSec));
      setIsPlaying(false);
      currentTimeRef.current = clamped;
      setCurrentTime(clamped);
      paintFrameAt(clamped);
    },
    [state.durationSec, paintFrameAt]
  );

  // Studio keyboard shortcuts (ignored when typing in inputs)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.code === 'Space') {
        event.preventDefault();
        handleTogglePlay();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        handleRestart();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleScrub(currentTimeRef.current - 0.25);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleScrub(currentTimeRef.current + 0.25);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, handleRestart, handleScrub]);

  const handleTrackPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    handleScrub(ratio * state.durationSec);
  };

  const handleExportMp4 = useCallback(async () => {
    if (isExporting || Boolean(supportWarning)) return;
    setExportError(null);
    setIsExporting(true);
    setIsPlaying(false);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await exportClipToMp4(state, {
        isPro,
        signal: controller.signal,
        onProgress: (p) => setExportProgress(p),
      });

      triggerBlobDownload(result.blob, result.filename);
      trackEvent('mp4_exported', {
        template: state.template,
        aspectRatio: state.aspectRatio,
        isPro,
        width: exportDims.width,
        fps: exportDims.fps,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setExportProgress(null);
      } else {
        const message =
          err instanceof Error ? err.message : 'Unexpected error while encoding MP4.';
        setExportError(message);
        setExportProgress(null);
      }
    } finally {
      setIsExporting(false);
      abortRef.current = null;
    }
  }, [isExporting, supportWarning, state, isPro, exportDims.width, exportDims.fps]);

  const handleCancelExport = () => {
    abortRef.current?.abort();
  };

  const setAspectRatio = (aspectRatio: AspectRatio) =>
    onChange((prev) => ({ ...prev, aspectRatio }));

  const setPalette = (paletteId: PaletteId) =>
    onChange((prev) => ({ ...prev, paletteId, customAccent: null }));

  const tickMarks = Array.from({ length: state.durationSec + 1 }, (_, i) => i);

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-[#DCE3EC]">
      {/* Deep Slate Light Mat Studio Stage — Properly Bounded So Monitor Never Clips */}
      <div className="studio-stage-mat relative flex min-h-[420px] flex-1 flex-col items-center justify-center gap-3 overflow-hidden px-4 py-3.5 sm:px-7 sm:py-4 lg:min-h-0">
        {/* Centered Floating Stage Quick-Bar */}
        <div className="z-10 flex shrink-0 flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-300/90 bg-white/95 px-2.5 py-1.5 shadow-[0_4px_16px_rgba(15,23,42,0.08)] backdrop-blur-sm">
          {/* 1-Click Aspect Ratio Switcher */}
          <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setAspectRatio('9:16')}
              className={`flex items-center gap-1 rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-all ${
                state.aspectRatio === '9:16'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Smartphone className="h-3 w-3" />
              <span>9:16</span>
            </button>
            <button
              type="button"
              onClick={() => setAspectRatio('16:9')}
              className={`flex items-center gap-1 rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-all ${
                state.aspectRatio === '16:9'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Monitor className="h-3 w-3" />
              <span>16:9</span>
            </button>
          </div>

          <span className="h-4 w-px bg-slate-200" aria-hidden="true" />

          {/* Live Dual-Tone Theme Palette Dots */}
          <div className="flex items-center gap-1.5 px-1" role="group" aria-label="Video color themes">
            {PALETTE_LIST.map((p) => {
              const selected = state.paletteId === p.id && !state.customAccent;
              return (
                <button
                  key={p.id}
                  type="button"
                  title={p.isLight ? `${p.name} (Light)` : p.name}
                  aria-label={`Switch theme to ${p.name}`}
                  onClick={() => setPalette(p.id)}
                  className={`h-4.5 w-4.5 rounded-full transition-transform hover:scale-110 ${
                    selected
                      ? 'ring-2 ring-slate-900 ring-offset-2 ring-offset-white'
                      : p.isLight
                        ? 'ring-1 ring-slate-400'
                        : 'ring-1 ring-black/15'
                  }`}
                  style={{
                    background: p.isLight
                      ? `linear-gradient(135deg, #FAF9F6 48%, ${p.accent} 52%)`
                      : `linear-gradient(135deg, ${p.accent} 48%, ${p.accentSecondary} 52%)`,
                  }}
                />
              );
            })}
          </div>

          <span className="hidden h-4 w-px bg-slate-200 sm:inline-block" aria-hidden="true" />

          {/* Live Output Spec */}
          <div className="hidden items-center gap-1.5 px-1 font-mono text-[11px] font-semibold text-slate-700 sm:flex">
            <span
              className={`h-2 w-2 rounded-full ${
                isPlaying ? 'bg-orange-600' : 'bg-slate-400'
              }`}
            />
            <span>
              {exportDims.width}×{exportDims.height}
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-500">{exportDims.fps}fps</span>
          </div>

          {!isPro && (
            <>
              <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-700 transition hover:bg-orange-100"
              >
                Remove watermark
              </button>
            </>
          )}
        </div>

        {/* Studio Monitor Frame — Responsive Viewport Cap Keeps Clean Margin on All 4 Sides */}
        <div
          className="flex min-h-0 flex-col rounded-2xl bg-slate-950 p-2 shadow-[0_24px_56px_-16px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/25"
          style={{
            width: isPortrait
              ? 'auto'
              : 'min(100%, 760px, calc((100vh - 300px) * 16 / 9))',
            maxWidth: '100%',
          }}
        >
          {/* Integrated Monitor Status Strip */}
          <div className="mb-1.5 flex shrink-0 items-center justify-between gap-3 px-2 pt-0.5">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isPlaying ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.75)]' : 'bg-slate-500'
                }`}
              />
              <span className="truncate text-[11px] font-semibold text-slate-100">
                {TEMPLATE_LABELS[state.template]}
              </span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-300">
                {state.aspectRatio}
              </span>
            </div>

            <button
              type="button"
              onClick={handleRestart}
              title="Replay from start (R)"
              className="flex shrink-0 items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-100 transition hover:bg-white/20"
            >
              <RotateCcw className="h-3 w-3 text-orange-400" />
              <span>Replay</span>
            </button>
          </div>

          {/* Crisp Canvas Surface */}
          <div
            className="relative flex items-center justify-center overflow-hidden rounded-xl bg-black ring-1 ring-white/10"
            style={{
              aspectRatio: isPortrait ? '9 / 16' : '16 / 9',
              height: isPortrait ? 'min(54vh, calc(100vh - 300px), 520px)' : 'auto',
              width: isPortrait ? 'auto' : '100%',
            }}
          >
            <canvas ref={canvasRef} className="h-full w-full object-contain" />
          </div>
        </div>
      </div>

      {/* Inline Warnings / Export Progress Banner */}
      {(supportWarning || exportError || exportProgress) && (
        <div className="space-y-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
          {supportWarning && (
            <div className="flex items-center gap-2 text-xs font-medium text-amber-800">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>{supportWarning}</span>
            </div>
          )}

          {exportError && (
            <div className="flex items-center gap-2 text-xs font-medium text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{exportError}</span>
            </div>
          )}

          {exportProgress && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-900">
                  {exportProgress.phase === 'done' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Loader2 className="h-4 w-4 animate-spin text-orange-600" />
                  )}
                  <span>{exportProgress.message}</span>
                </span>
                <span className="font-mono text-xs font-semibold text-slate-900">
                  {exportProgress.percent}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-orange-600 transition-all duration-150"
                  style={{ width: `${exportProgress.percent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Docked White Studio Transport + Annotated Timeline + Vermilion Export CTA */}
      <div className="shrink-0 border-t border-slate-300/80 bg-white px-4 py-3 sm:px-5">
        {/* Annotated Motion Phases + Precision Scrubber */}
        <div className="mb-2.5">
          {/* Clean Template-Aware Phase Strip */}
          <div className="mb-1 flex w-full items-center gap-1">
            {motionPhases.map((phase) => {
              const widthPct = phase.endPct - phase.startPct;
              const isActive =
                progressPct >= phase.startPct &&
                (phase.endPct === 100 ? progressPct <= 100 : progressPct < phase.endPct);
              const showTime = widthPct >= 22;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => handleScrub((phase.startPct / 100) * state.durationSec)}
                  style={{ width: `${widthPct}%` }}
                  className={`flex items-center justify-center gap-1.5 overflow-hidden rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider transition-colors sm:justify-between ${
                    isActive
                      ? 'bg-orange-50 text-orange-700 ring-1 ring-orange-200/80'
                      : 'bg-slate-100/80 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                  }`}
                >
                  <span className="truncate">{phase.label}</span>
                  {showTime && (
                    <span className="hidden shrink-0 font-mono text-[9px] font-medium opacity-70 sm:inline">
                      {((phase.startPct / 100) * state.durationSec).toFixed(1)}s
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="Timeline scrubber"
            aria-valuemin={0}
            aria-valuemax={state.durationSec}
            aria-valuenow={Number(currentTime.toFixed(2))}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              handleTrackPointer(e.clientX);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1) handleTrackPointer(e.clientX);
            }}
            className="group relative flex h-5 cursor-pointer select-none flex-col justify-center"
          >
            {/* Base Track */}
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-slate-900"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Vermilion Playhead Needle */}
            <div
              className="pointer-events-none absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-600 shadow-xs ring-2 ring-white transition-transform group-hover:scale-y-110"
              style={{ left: `${progressPct}%` }}
            />
          </div>

          {/* Second Ruler Ticks */}
          <div className="flex justify-between px-0.5 font-mono text-[10px] font-medium text-slate-400">
            {tickMarks.map((sec) => (
              <span
                key={sec}
                className={
                  sec === 0 || sec === state.durationSec || sec % 2 === 0
                    ? 'opacity-100'
                    : 'hidden opacity-60 sm:inline'
                }
              >
                {sec}s
              </span>
            ))}
          </div>
        </div>

        {/* Controls & Vibrant Vermilion Export Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Transport Controls + Timecode */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              title="Play / Pause (Space)"
              aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
              className="flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 text-slate-950 transition hover:border-slate-400 hover:bg-slate-100"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              title="Restart (R)"
              aria-label="Restart preview"
              className="flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleScrub(currentTimeRef.current - 0.25)}
              title="Step back 0.25s (Left arrow)"
              aria-label="Step backward"
              className="hidden h-8.5 w-8.5 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 sm:flex"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleScrub(currentTimeRef.current + 0.25)}
              title="Step forward 0.25s (Right arrow)"
              aria-label="Step forward"
              className="hidden h-8.5 w-8.5 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 sm:flex"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <div className="ml-2 font-mono text-xs font-medium text-slate-500">
              <span className="font-semibold text-slate-950">{currentTime.toFixed(2)}s</span>
              <span className="mx-1 text-slate-400">/</span>
              <span>{state.durationSec.toFixed(2)}s</span>
            </div>

            {/* Subtle Shareable Legal Links — Zero Extra Vertical Height */}
            <div className="ml-2 hidden items-center gap-2 border-l border-slate-200 pl-3 text-[11px] text-slate-400 2xl:flex">
              <a
                href="/terms"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateLegal('/terms');
                }}
                className="transition hover:text-slate-700"
              >
                Terms
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="/privacy"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateLegal('/privacy');
                }}
                className="transition hover:text-slate-700"
              >
                Privacy
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="/refunds"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateLegal('/refunds');
                }}
                className="transition hover:text-slate-700"
              >
                Refunds
              </a>
            </div>
          </div>

          {/* Right: Free-Tier 1080p Nudge / Pro Engine Note + Energetic Vermilion Export CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {isPro ? (
              <div className="hidden items-center gap-2.5 text-[11px] text-slate-500 xl:flex">
                <span>Local WebCodecs H.264 · Space to play</span>
                <span className="text-slate-300 2xl:hidden">|</span>
                <span className="flex items-center gap-1.5 text-slate-400 2xl:hidden">
                  <a
                    href="/terms"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateLegal('/terms');
                    }}
                    className="hover:text-slate-700"
                  >
                    Terms
                  </a>
                  <span>·</span>
                  <a
                    href="/privacy"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateLegal('/privacy');
                    }}
                    className="hover:text-slate-700"
                  >
                    Privacy
                  </a>
                  <span>·</span>
                  <a
                    href="/refunds"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateLegal('/refunds');
                    }}
                    className="hover:text-slate-700"
                  >
                    Refunds
                  </a>
                </span>
              </div>
            ) : (
              <div className="hidden items-center gap-2.5 md:flex">
                <button
                  type="button"
                  onClick={onOpenUpgrade}
                  className="rounded-lg border border-orange-200/80 bg-orange-50/70 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-slate-950"
                >
                  720p · Watermark ·{' '}
                  <span className="font-semibold text-orange-700">Go 1080p60 →</span>
                </button>
                <span className="hidden items-center gap-1.5 text-[11px] text-slate-400 xl:flex 2xl:hidden">
                  <a
                    href="/terms"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateLegal('/terms');
                    }}
                    className="hover:text-slate-700"
                  >
                    Terms
                  </a>
                  <span>·</span>
                  <a
                    href="/privacy"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateLegal('/privacy');
                    }}
                    className="hover:text-slate-700"
                  >
                    Privacy
                  </a>
                  <span>·</span>
                  <a
                    href="/refunds"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateLegal('/refunds');
                    }}
                    className="hover:text-slate-700"
                  >
                    Refunds
                  </a>
                </span>
              </div>
            )}

            {isExporting && (
              <button
                type="button"
                onClick={handleCancelExport}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <Square className="h-3 w-3 fill-current" />
                <span>Cancel</span>
              </button>
            )}

            <button
              type="button"
              disabled={isExporting || Boolean(supportWarning)}
              onClick={handleExportMp4}
              className="flex h-9 items-center gap-2 rounded-xl bg-orange-600 px-4 text-xs font-semibold text-white shadow-[0_2px_10px_rgba(234,88,12,0.32)] transition hover:bg-orange-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Encoding MP4…</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" strokeWidth={2.25} />
                  <span>Export {isPro ? '1080p60' : '720p'} MP4</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
