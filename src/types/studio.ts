export type TemplateId = 'bar-showdown' | 'head-to-head' | 'step-explainer';

export type AspectRatio = '9:16' | '16:9';

export type PaletteId = 'midnight' | 'emerald' | 'amber' | 'crimson' | 'paper';

export type MotionStyle = 'snappy' | 'smooth' | 'bouncy';

export interface ThemePalette {
  id: PaletteId;
  name: string;
  isLight?: boolean;
  bgTop: string;
  bgBottom: string;
  surface: string;
  surfaceBorder: string;
  accent: string;
  accentSecondary: string;
  textPrimary: string;
  textMuted: string;
  gridColor: string;
}

export interface BarItem {
  id: string;
  label: string;
  sublabel?: string;
  value: number;
  highlight?: boolean;
}

export interface BarShowdownConfig {
  kicker: string;
  title: string;
  subtitle: string;
  source: string;
  prefix: string;
  suffix: string;
  decimals: number;
  items: BarItem[];
}

export interface HeadToHeadMetric {
  id: string;
  label: string;
  leftDisplay: string;
  rightDisplay: string;
  leftScore: number; // 0-100 visual bar weight
  rightScore: number; // 0-100 visual bar weight
  winner: 'left' | 'right' | 'tie';
}

export interface HeadToHeadConfig {
  kicker: string;
  title: string;
  source: string;
  leftName: string;
  leftTag: string;
  rightName: string;
  rightTag: string;
  verdict: string;
  metrics: HeadToHeadMetric[];
}

export interface ExplainerStep {
  id: string;
  badge: string;
  heading: string;
  detail: string;
}

export interface StepExplainerConfig {
  kicker: string;
  title: string;
  subtitle: string;
  source: string;
  footerCallout: string;
  steps: ExplainerStep[];
}

export interface StudioState {
  template: TemplateId;
  aspectRatio: AspectRatio;
  paletteId: PaletteId;
  motionStyle: MotionStyle;
  customAccent: string | null; // Pro-only hex override
  durationSec: number; // 5 to 15 seconds
  barShowdown: BarShowdownConfig;
  headToHead: HeadToHeadConfig;
  stepExplainer: StepExplainerConfig;
}

export interface RenderOptions {
  width: number;
  height: number;
  showWatermark: boolean;
  watermarkText: string;
}

export interface PresetItem {
  id: string;
  name: string;
  badge: string;
  template: TemplateId;
  aspectRatio: AspectRatio;
  paletteId: PaletteId;
  durationSec: number;
  barShowdown?: BarShowdownConfig;
  headToHead?: HeadToHeadConfig;
  stepExplainer?: StepExplainerConfig;
}

export interface ExportProgress {
  phase: 'preparing' | 'rendering' | 'finalizing' | 'done' | 'error';
  currentFrame: number;
  totalFrames: number;
  percent: number;
  message: string;
}
