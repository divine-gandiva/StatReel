import { PALETTES } from '../config/brand';
import { INITIAL_STUDIO_STATE, PRESETS } from '../data/presets';
import type { AspectRatio, MotionStyle, PaletteId, StudioState, TemplateId } from '../types/studio';

const STORAGE_KEY = 'statreel_studio_v1';

interface PersistedStudioPayload {
  state: StudioState;
  activePresetId: string | null;
}

const VALID_TEMPLATES: TemplateId[] = ['bar-showdown', 'head-to-head', 'step-explainer'];
const VALID_ASPECTS: AspectRatio[] = ['9:16', '16:9'];
const VALID_MOTIONS: MotionStyle[] = ['snappy', 'smooth', 'bouncy'];

function isValidPaletteId(value: unknown): value is PaletteId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(PALETTES, value);
}

export function loadPersistedStudio(): PersistedStudioPayload {
  const fallback: PersistedStudioPayload = {
    state: INITIAL_STUDIO_STATE,
    activePresetId: 'swe-salaries',
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<PersistedStudioPayload>;
    if (!parsed || typeof parsed !== 'object' || !parsed.state || typeof parsed.state !== 'object') {
      return fallback;
    }

    const saved = parsed.state as Partial<StudioState>;
    const template = VALID_TEMPLATES.includes(saved.template as TemplateId)
      ? (saved.template as TemplateId)
      : INITIAL_STUDIO_STATE.template;
    const aspectRatio = VALID_ASPECTS.includes(saved.aspectRatio as AspectRatio)
      ? (saved.aspectRatio as AspectRatio)
      : INITIAL_STUDIO_STATE.aspectRatio;
    const paletteId = isValidPaletteId(saved.paletteId)
      ? saved.paletteId
      : INITIAL_STUDIO_STATE.paletteId;
    const motionStyle = VALID_MOTIONS.includes(saved.motionStyle as MotionStyle)
      ? (saved.motionStyle as MotionStyle)
      : INITIAL_STUDIO_STATE.motionStyle;
    const durationSec =
      typeof saved.durationSec === 'number' && Number.isFinite(saved.durationSec)
        ? Math.max(5, Math.min(15, Math.round(saved.durationSec)))
        : INITIAL_STUDIO_STATE.durationSec;

    const barShowdown =
      saved.barShowdown &&
      typeof saved.barShowdown === 'object' &&
      Array.isArray(saved.barShowdown.items) &&
      saved.barShowdown.items.length >= 2
        ? { ...INITIAL_STUDIO_STATE.barShowdown, ...saved.barShowdown }
        : INITIAL_STUDIO_STATE.barShowdown;

    const headToHead =
      saved.headToHead &&
      typeof saved.headToHead === 'object' &&
      Array.isArray(saved.headToHead.metrics) &&
      saved.headToHead.metrics.length >= 2
        ? { ...INITIAL_STUDIO_STATE.headToHead, ...saved.headToHead }
        : INITIAL_STUDIO_STATE.headToHead;

    const stepExplainer =
      saved.stepExplainer &&
      typeof saved.stepExplainer === 'object' &&
      Array.isArray(saved.stepExplainer.steps) &&
      saved.stepExplainer.steps.length >= 2
        ? { ...INITIAL_STUDIO_STATE.stepExplainer, ...saved.stepExplainer }
        : INITIAL_STUDIO_STATE.stepExplainer;

    const mergedState: StudioState = {
      ...INITIAL_STUDIO_STATE,
      ...saved,
      template,
      aspectRatio,
      paletteId,
      motionStyle,
      customAccent: typeof saved.customAccent === 'string' ? saved.customAccent : null,
      durationSec,
      barShowdown,
      headToHead,
      stepExplainer,
    };

    const matchedPreset =
      typeof parsed.activePresetId === 'string'
        ? PRESETS.find((p) => p.id === parsed.activePresetId && p.template === template)
        : undefined;

    return {
      state: mergedState,
      activePresetId: matchedPreset ? matchedPreset.id : null,
    };
  } catch {
    return fallback;
  }
}

export function savePersistedStudio(state: StudioState, activePresetId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedStudioPayload = { state, activePresetId };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function clearPersistedStudio(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures
  }
}
