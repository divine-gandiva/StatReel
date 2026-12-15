import { PALETTES } from '../config/brand';
import type {
  BarShowdownConfig,
  HeadToHeadConfig,
  MotionStyle,
  RenderOptions,
  StepExplainerConfig,
  StudioState,
  ThemePalette,
} from '../types/studio';
import {
  clamp01,
  easeInOutQuart,
  easeOutBackSoft,
  easeOutCubic,
  easeOutExpo,
  easeOutQuint,
  formatAnimatedNumber,
  segmentProgress,
} from './easing';

const FONT_SANS = '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

interface MotionProfile {
  enterEase: (t: number) => number;
  barEase: (t: number) => number;
  popEase: (t: number) => number;
  speedScale: number;
  travelScale: number;
  liftScale: number;
}

function getMotionProfile(style: MotionStyle = 'smooth'): MotionProfile {
  if (style === 'snappy') {
    return {
      enterEase: easeOutQuint,
      barEase: easeOutQuint,
      popEase: easeOutCubic,
      speedScale: 0.68,
      travelScale: 0.72,
      liftScale: 0.014,
    };
  }
  if (style === 'bouncy') {
    return {
      enterEase: easeOutBackSoft,
      barEase: easeOutBackSoft,
      popEase: easeOutBackSoft,
      speedScale: 0.96,
      travelScale: 1.25,
      liftScale: 0.032,
    };
  }
  return {
    enterEase: easeOutCubic,
    barEase: easeOutExpo,
    popEase: easeOutBackSoft,
    speedScale: 1.0,
    travelScale: 1.0,
    liftScale: 0.02,
  };
}

interface SurfaceTokens {
  isLight: boolean;
  trackBg: string;
  railIdle: string;
  badgeInkOnAccent: string;
  idleNodeBg: string;
  idleNodeBorder: string;
  rankIdleBg: string;
  secondaryValueInk: string;
  mutedValueInk: string;
  centerPillBg: string;
  centerPillBorder: string;
  centerPillText: string;
  centerAxisInk: string;
  vsMedallionBg: string;
  vsMedallionBorder: string;
  vsMedallionText: string;
  watermarkBg: string;
  watermarkBorder: string;
  watermarkText: string;
  sheenColor: string;
  glowPrimaryAlpha: number;
  glowSecondaryAlpha: number;
  sparkFill: string;
}

function getSurfaceTokens(palette: ThemePalette): SurfaceTokens {
  const isLight = Boolean(palette.isLight);
  return {
    isLight,
    trackBg: isLight ? 'rgba(15, 23, 42, 0.085)' : 'rgba(255, 255, 255, 0.08)',
    railIdle: isLight ? 'rgba(15, 23, 42, 0.13)' : 'rgba(255, 255, 255, 0.11)',
    badgeInkOnAccent: isLight ? '#FFFFFF' : '#090B10',
    idleNodeBg: isLight ? '#E2E8F0' : '#151923',
    idleNodeBorder: isLight ? 'rgba(15, 23, 42, 0.18)' : 'rgba(255, 255, 255, 0.16)',
    rankIdleBg: isLight ? 'rgba(15, 23, 42, 0.075)' : 'rgba(255, 255, 255, 0.09)',
    secondaryValueInk: isLight ? '#334155' : '#E2E8F0',
    mutedValueInk: isLight ? 'rgba(71, 85, 105, 0.72)' : 'rgba(203, 213, 225, 0.7)',
    centerPillBg: isLight ? 'rgba(15, 23, 42, 0.065)' : 'rgba(255, 255, 255, 0.08)',
    centerPillBorder: isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.13)',
    centerPillText: isLight ? '#334155' : '#E2E8F0',
    centerAxisInk: isLight ? 'rgba(15, 23, 42, 0.28)' : 'rgba(255, 255, 255, 0.35)',
    vsMedallionBg: isLight ? '#0F172A' : '#090B10',
    vsMedallionBorder: isLight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.34)',
    vsMedallionText: '#F8FAFC',
    watermarkBg: isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(9, 11, 16, 0.78)',
    watermarkBorder: isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.16)',
    watermarkText: isLight ? '#0F172A' : 'rgba(248, 250, 252, 0.92)',
    sheenColor: isLight ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.09)',
    glowPrimaryAlpha: isLight ? 0.075 : 0.16,
    glowSecondaryAlpha: isLight ? 0.06 : 0.11,
    sparkFill: isLight ? palette.accent : '#FFFFFF',
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(99, 102, 241, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getEffectivePalette(state: StudioState): ThemePalette {
  const base = PALETTES[state.paletteId] || PALETTES.midnight;
  if (!state.customAccent) return base;
  return {
    ...base,
    accent: state.customAccent,
    surfaceBorder: base.isLight ? 'rgba(15, 23, 42, 0.12)' : hexToRgba(state.customAccent, 0.24),
  };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (!text) return '';
  if (ctx.measureText(text).width <= maxWidth) return text;
  const ellipsis = '…';
  let low = 0;
  let high = text.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (ctx.measureText(text.slice(0, mid) + ellipsis).width <= maxWidth) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return text.slice(0, Math.max(0, low)) + ellipsis;
}

function wrapLines(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(' ');
        lines.push(truncateText(ctx, rest, maxWidth));
        return lines;
      }
    }
  }
  lines.push(truncateText(ctx, current, maxWidth));
  return lines.slice(0, maxLines);
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  palette: ThemePalette,
  tokens: SurfaceTokens,
  width: number,
  height: number,
  timeSec: number,
  durationSec: number
): void {
  // Base gradient
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, palette.bgTop);
  bg.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle drifting ambient radial glows
  const phase = (timeSec / Math.max(1, durationSec)) * Math.PI * 2;
  const gx1 = width * (0.18 + Math.sin(phase) * 0.04);
  const gy1 = height * (0.14 + Math.cos(phase) * 0.03);
  const rad1 = Math.max(width, height) * 0.52;
  const glow1 = ctx.createRadialGradient(gx1, gy1, 0, gx1, gy1, rad1);
  glow1.addColorStop(0, hexToRgba(palette.accent, tokens.glowPrimaryAlpha));
  glow1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  const gx2 = width * (0.86 - Math.sin(phase) * 0.03);
  const gy2 = height * (0.85 - Math.cos(phase) * 0.03);
  const rad2 = Math.max(width, height) * 0.45;
  const glow2 = ctx.createRadialGradient(gx2, gy2, 0, gx2, gy2, rad2);
  glow2.addColorStop(0, hexToRgba(palette.accentSecondary, tokens.glowSecondaryAlpha));
  glow2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, width, height);

  // Crisp architectural dot grid
  const s = Math.min(width, height) / 1080;
  const spacing = Math.round(52 * s);
  const dotRadius = Math.max(1, 1.35 * s);
  ctx.fillStyle = palette.gridColor;
  for (let y = spacing / 2; y < height; y += spacing) {
    for (let x = spacing / 2; x < width; x += spacing) {
      ctx.beginPath();
      ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle top accent hairline
  const lineGrad = ctx.createLinearGradient(0, 0, width, 0);
  lineGrad.addColorStop(0, hexToRgba(palette.accent, 0));
  lineGrad.addColorStop(0.5, hexToRgba(palette.accent, tokens.isLight ? 0.85 : 0.75));
  lineGrad.addColorStop(1, hexToRgba(palette.accent, 0));
  ctx.fillStyle = lineGrad;
  ctx.fillRect(0, 0, width, Math.max(2, Math.round(4 * s)));
}

function drawHeader(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  palette: ThemePalette,
  tokens: SurfaceTokens,
  motion: MotionProfile,
  kicker: string,
  title: string,
  subtitle: string | undefined,
  x: number,
  y: number,
  maxWidth: number,
  s: number,
  isPortrait: boolean,
  timeSec: number
): number {
  let cursorY = y;

  // Kicker pill
  if (kicker.trim()) {
    const p = motion.enterEase(segmentProgress(timeSec, 0.0, 0.44 * motion.speedScale));
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    ctx.translate(0, (1 - p) * 18 * motion.travelScale * s);

    const fontSize = Math.round((isPortrait ? 24 : 21) * s);
    ctx.font = `700 ${fontSize}px ${FONT_MONO}`;
    const label = kicker.trim().toUpperCase();
    const textW = ctx.measureText(label).width;
    const padX = 20 * s;
    const dotSpace = 22 * s;
    const pillH = Math.round((isPortrait ? 48 : 42) * s);
    const pillW = Math.min(maxWidth, textW + padX * 2 + dotSpace);

    roundRectPath(ctx, x, cursorY, pillW, pillH, pillH / 2);
    ctx.fillStyle = hexToRgba(palette.accent, tokens.isLight ? 0.1 : 0.14);
    ctx.fill();
    ctx.lineWidth = Math.max(1, 1.5 * s);
    ctx.strokeStyle = hexToRgba(palette.accent, tokens.isLight ? 0.32 : 0.42);
    ctx.stroke();

    // Accent dot
    ctx.beginPath();
    ctx.arc(x + padX + 5 * s, cursorY + pillH / 2, 5.5 * s, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();

    ctx.fillStyle = palette.textPrimary;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(
      truncateText(ctx, label, pillW - padX * 2 - dotSpace),
      x + padX + dotSpace,
      cursorY + pillH / 2 + 1 * s
    );
    ctx.restore();
    cursorY += pillH + (isPortrait ? 28 : 20) * s;
  }

  // Main title
  const titleP = motion.enterEase(segmentProgress(timeSec, 0.08 * motion.speedScale, 0.52 * motion.speedScale));
  const titleSize = Math.round((isPortrait ? 68 : 56) * s);
  ctx.save();
  ctx.globalAlpha = clamp01(titleP);
  ctx.translate(0, (1 - titleP) * 24 * motion.travelScale * s);
  ctx.font = `800 ${titleSize}px ${FONT_SANS}`;
  ctx.fillStyle = palette.textPrimary;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const titleLines = wrapLines(ctx, title || 'Untitled Clip', maxWidth, 2);
  const titleLH = titleSize * 1.12;
  for (const line of titleLines) {
    ctx.fillText(line, x, cursorY);
    cursorY += titleLH;
  }
  ctx.restore();

  // Optional subtitle
  if (subtitle && subtitle.trim()) {
    cursorY += (isPortrait ? 12 : 8) * s;
    const subP = motion.enterEase(segmentProgress(timeSec, 0.16 * motion.speedScale, 0.5 * motion.speedScale));
    const subSize = Math.round((isPortrait ? 30 : 25) * s);
    ctx.save();
    ctx.globalAlpha = clamp01(subP);
    ctx.translate(0, (1 - subP) * 16 * motion.travelScale * s);
    ctx.font = `500 ${subSize}px ${FONT_SANS}`;
    ctx.fillStyle = palette.textMuted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const subLines = wrapLines(ctx, subtitle, maxWidth, 2);
    const subLH = subSize * 1.3;
    for (const line of subLines) {
      ctx.fillText(line, x, cursorY);
      cursorY += subLH;
    }
    ctx.restore();
  }

  return cursorY;
}

function drawFooterAndWatermark(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  palette: ThemePalette,
  tokens: SurfaceTokens,
  source: string,
  options: RenderOptions,
  padX: number,
  s: number,
  timeSec: number,
  durationSec: number
): void {
  const { width, height, showWatermark, watermarkText } = options;
  const footerY = height - Math.round(68 * s);
  const fade = easeOutCubic(segmentProgress(timeSec, 0.32, 0.55));

  // Bottom progress rail (subtle playback cue)
  const progress = clamp01(timeSec / Math.max(0.1, durationSec));
  const railH = Math.max(3, Math.round(5 * s));
  ctx.fillStyle = tokens.trackBg;
  ctx.fillRect(0, height - railH, width, railH);
  const progGrad = ctx.createLinearGradient(0, 0, width, 0);
  progGrad.addColorStop(0, palette.accent);
  progGrad.addColorStop(1, palette.accentSecondary);
  ctx.fillStyle = progGrad;
  ctx.fillRect(0, height - railH, width * progress, railH);

  // Source text bottom-left
  if (source.trim()) {
    ctx.save();
    ctx.globalAlpha = fade * (tokens.isLight ? 0.85 : 0.78);
    ctx.font = `500 ${Math.round(22 * s)}px ${FONT_SANS}`;
    ctx.fillStyle = palette.textMuted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const maxSourceW = showWatermark ? width - padX * 2 - 330 * s : width - padX * 2;
    ctx.fillText(truncateText(ctx, source.trim(), Math.max(120 * s, maxSourceW)), padX, footerY);
    ctx.restore();
  }

  // Watermark badge bottom-right (Free tier distribution loop)
  if (showWatermark && watermarkText.trim()) {
    ctx.save();
    const fontSize = Math.round(21 * s);
    ctx.font = `600 ${fontSize}px ${FONT_MONO}`;
    const textW = ctx.measureText(watermarkText).width;
    const pillPadX = 18 * s;
    const dotW = 16 * s;
    const pillW = textW + pillPadX * 2 + dotW;
    const pillH = Math.round(42 * s);
    const pillX = width - padX - pillW;
    const pillY = footerY - pillH / 2;

    roundRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fillStyle = tokens.watermarkBg;
    ctx.fill();
    ctx.lineWidth = Math.max(1, 1.4 * s);
    ctx.strokeStyle = tokens.watermarkBorder;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(pillX + pillPadX + 4 * s, footerY, 4.5 * s, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();

    ctx.fillStyle = tokens.watermarkText;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(watermarkText, pillX + pillPadX + dotW, footerY + 0.5 * s);
    ctx.restore();
  }
}

function drawBarShowdown(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  config: BarShowdownConfig,
  palette: ThemePalette,
  tokens: SurfaceTokens,
  motion: MotionProfile,
  options: RenderOptions,
  timeSec: number,
  durationSec: number
): void {
  const { width, height } = options;
  const isPortrait = height > width;
  const s = Math.min(width, height) / 1080;
  const padX = Math.round((isPortrait ? 78 : 108) * s);
  const topY = Math.round((isPortrait ? 132 : 76) * s);
  const contentW = width - padX * 2;

  const afterHeaderY = drawHeader(
    ctx,
    palette,
    tokens,
    motion,
    config.kicker,
    config.title,
    config.subtitle,
    padX,
    topY,
    contentW,
    s,
    isPortrait,
    timeSec
  );

  const items = config.items.slice(0, 6);
  if (items.length === 0) return;

  const maxVal = Math.max(1, ...items.map((item) => Math.max(0, Number(item.value) || 0)));
  const startY = afterHeaderY + (isPortrait ? 56 : 34) * s;
  const bottomLimitY = height - (isPortrait ? 150 : 120) * s;
  const availableH = Math.max(200 * s, bottomLimitY - startY);
  const gap = (isPortrait ? 28 : 18) * s;
  const cardH = Math.min(
    (isPortrait ? 184 : 112) * s,
    (availableH - gap * (items.length - 1)) / items.length
  );

  // Animation pacing scaled by motion feel
  const animBudget = Math.max(1.8, durationSec * 0.62 * motion.speedScale);
  const stagger = Math.min(0.24, animBudget * 0.085);
  const barGrowDur = Math.max(0.95, animBudget - stagger * items.length);

  items.forEach((item, idx) => {
    const rowStart = 0.38 * motion.speedScale + idx * stagger;
    const enterP = motion.enterEase(segmentProgress(timeSec, rowStart, 0.44 * motion.speedScale));
    const rawRaceP = segmentProgress(timeSec, rowStart + 0.12 * motion.speedScale, barGrowDur);
    const barRaceP = motion.barEase(rawRaceP);
    const numRaceP = clamp01(easeOutExpo(rawRaceP));

    const y = startY + idx * (cardH + gap);
    const ratio = clamp01((Number(item.value) || 0) / maxVal);
    const currentValue = (Number(item.value) || 0) * numRaceP;
    const isTop = Boolean(item.highlight) || idx === 0;

    ctx.save();
    ctx.globalAlpha = clamp01(enterP);
    ctx.translate(0, (1 - enterP) * 26 * motion.travelScale * s);

    // Card background
    roundRectPath(ctx, padX, y, contentW, cardH, 22 * s);
    if (tokens.isLight) {
      ctx.fillStyle = palette.surface;
      ctx.fill();
      if (isTop) {
        ctx.fillStyle = hexToRgba(palette.accent, 0.055);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = isTop ? hexToRgba(palette.accent, 0.095) : palette.surface;
      ctx.fill();
    }
    ctx.lineWidth = Math.max(1, (isTop ? 2 : 1.2) * s);
    ctx.strokeStyle = isTop
      ? hexToRgba(palette.accent, tokens.isLight ? 0.52 : 0.48)
      : palette.surfaceBorder;
    ctx.stroke();

    const innerPadX = (isPortrait ? 28 : 26) * s;
    const innerPadY = (isPortrait ? 22 : 14) * s;

    // Rank pill + label row
    const rankSize = (isPortrait ? 38 : 30) * s;
    const labelY = y + innerPadY + rankSize / 2;

    roundRectPath(ctx, padX + innerPadX, y + innerPadY, rankSize, rankSize, 10 * s);
    ctx.fillStyle = isTop ? palette.accent : tokens.rankIdleBg;
    ctx.fill();

    ctx.font = `700 ${Math.round((isPortrait ? 20 : 17) * s)}px ${FONT_MONO}`;
    ctx.fillStyle = isTop ? tokens.badgeInkOnAccent : palette.textMuted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${idx + 1}`, padX + innerPadX + rankSize / 2, labelY + 0.5 * s);

    // Animated value readout on top-right
    const valFontSize = Math.round((isPortrait ? 40 : 32) * s);
    ctx.font = `800 ${valFontSize}px ${FONT_MONO}`;
    const valueStr = formatAnimatedNumber(currentValue, config.decimals, config.prefix, config.suffix);
    const valW = ctx.measureText(valueStr).width;
    ctx.fillStyle = isTop ? palette.textPrimary : tokens.secondaryValueInk;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(valueStr, padX + contentW - innerPadX, labelY);

    // Label + optional sublabel
    const labelX = padX + innerPadX + rankSize + 16 * s;
    const maxLabelW = contentW - innerPadX * 2 - rankSize - valW - 36 * s;
    ctx.font = `700 ${Math.round((isPortrait ? 32 : 26) * s)}px ${FONT_SANS}`;
    ctx.fillStyle = palette.textPrimary;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const labelText = truncateText(ctx, item.label || `Item ${idx + 1}`, Math.max(80 * s, maxLabelW));
    ctx.fillText(labelText, labelX, labelY);

    if (item.sublabel?.trim() && !isPortrait) {
      const labelRenderedW = ctx.measureText(labelText).width;
      const remainingW = maxLabelW - labelRenderedW - 14 * s;
      if (remainingW > 60 * s) {
        ctx.font = `500 ${Math.round(20 * s)}px ${FONT_SANS}`;
        ctx.fillStyle = palette.textMuted;
        ctx.fillText(
          truncateText(ctx, `· ${item.sublabel.trim()}`, remainingW),
          labelX + labelRenderedW + 12 * s,
          labelY + 1 * s
        );
      }
    } else if (item.sublabel?.trim() && isPortrait && cardH >= 150 * s) {
      ctx.font = `500 ${Math.round(22 * s)}px ${FONT_SANS}`;
      ctx.fillStyle = palette.textMuted;
      ctx.fillText(
        truncateText(ctx, item.sublabel.trim(), Math.max(80 * s, maxLabelW)),
        labelX,
        labelY + 32 * s
      );
    }

    // Track bar
    const barH = Math.round((isPortrait ? 28 : 22) * s);
    const barX = padX + innerPadX;
    const barW = contentW - innerPadX * 2;
    const barY = y + cardH - innerPadY - barH;

    roundRectPath(ctx, barX, barY, barW, barH, barH / 2);
    ctx.fillStyle = tokens.trackBg;
    ctx.fill();

    // Filled racing bar (subtle spring overshoot capped at barW)
    const filledW = Math.min(barW, Math.max(barH, barW * ratio * barRaceP));
    if (rawRaceP > 0.005) {
      ctx.save();
      roundRectPath(ctx, barX, barY, filledW, barH, barH / 2);
      const fillGrad = ctx.createLinearGradient(barX, barY, barX + filledW, barY);
      if (isTop) {
        fillGrad.addColorStop(0, palette.accent);
        fillGrad.addColorStop(1, palette.accentSecondary);
        if (!tokens.isLight) {
          ctx.shadowColor = hexToRgba(palette.accent, 0.45);
          ctx.shadowBlur = 18 * s;
        }
      } else if (tokens.isLight) {
        fillGrad.addColorStop(0, hexToRgba(palette.accent, 0.78));
        fillGrad.addColorStop(1, hexToRgba(palette.accentSecondary, 0.72));
      } else {
        fillGrad.addColorStop(0, hexToRgba(palette.accent, 0.65));
        fillGrad.addColorStop(1, hexToRgba(palette.accentSecondary, 0.5));
      }
      ctx.fillStyle = fillGrad;
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  });

  drawFooterAndWatermark(ctx, palette, tokens, config.source, options, padX, s, timeSec, durationSec);
}

function drawHeadToHead(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  config: HeadToHeadConfig,
  palette: ThemePalette,
  tokens: SurfaceTokens,
  motion: MotionProfile,
  options: RenderOptions,
  timeSec: number,
  durationSec: number
): void {
  const { width, height } = options;
  const isPortrait = height > width;
  const s = Math.min(width, height) / 1080;
  const padX = Math.round((isPortrait ? 72 : 104) * s);
  const topY = Math.round((isPortrait ? 122 : 62) * s);
  const contentW = width - padX * 2;

  const afterHeaderY = drawHeader(
    ctx,
    palette,
    tokens,
    motion,
    config.kicker,
    config.title,
    undefined,
    padX,
    topY,
    contentW,
    s,
    isPortrait,
    timeSec
  );

  // Metric animation timing (computed up front so top contender cards display live win tallies)
  const metrics = config.metrics.slice(0, 5);
  const animSpan = Math.max(1.7, durationSec * 0.54 * motion.speedScale);
  const rowStagger = animSpan / Math.max(1, metrics.length + 0.55);
  const rowBaseStart = 0.56 * motion.speedScale;

  let leftWinsCount = 0;
  let rightWinsCount = 0;
  metrics.forEach((m, idx) => {
    const start = rowBaseStart + idx * rowStagger;
    if (timeSec >= start + 0.58 * motion.speedScale) {
      if (m.winner === 'left') leftWinsCount += 1;
      if (m.winner === 'right') rightWinsCount += 1;
    }
  });

  // Two contender header banners with generous VS medallion clearance + live score tally
  const cardsY = afterHeaderY + (isPortrait ? 38 : 22) * s;
  const cardsH = Math.round((isPortrait ? 132 : 94) * s);
  const splitGap = Math.round(32 * s);
  const halfW = (contentW - splitGap) / 2;

  const leftEnter = motion.enterEase(segmentProgress(timeSec, 0.24 * motion.speedScale, 0.44 * motion.speedScale));
  const rightEnter = motion.enterEase(segmentProgress(timeSec, 0.3 * motion.speedScale, 0.44 * motion.speedScale));
  const scoreBoxW = Math.round((isPortrait ? 58 : 50) * s);
  const scoreBoxH = Math.round((isPortrait ? 60 : 50) * s);
  const scoreMedallionMargin = Math.round((isPortrait ? 40 : 44) * s);

  // Left Contender Card (accent)
  ctx.save();
  ctx.globalAlpha = clamp01(leftEnter);
  ctx.translate(-(1 - leftEnter) * 32 * motion.travelScale * s, 0);
  roundRectPath(ctx, padX, cardsY, halfW, cardsH, 22 * s);
  if (tokens.isLight) {
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.fillStyle = hexToRgba(palette.accent, 0.08);
    ctx.fill();
  } else {
    ctx.fillStyle = hexToRgba(palette.accent, 0.14);
    ctx.fill();
  }
  ctx.lineWidth = Math.max(1.5, 2.2 * s);
  ctx.strokeStyle = hexToRgba(palette.accent, tokens.isLight ? 0.55 : 0.62);
  ctx.stroke();

  // Left color stripe
  roundRectPath(ctx, padX, cardsY + 14 * s, 6 * s, cardsH - 28 * s, 3 * s);
  ctx.fillStyle = palette.accent;
  ctx.fill();

  const leftTextMaxW = halfW - scoreBoxW - scoreMedallionMargin - 40 * s;
  ctx.font = `800 ${Math.round((isPortrait ? 31 : 26) * s)}px ${FONT_SANS}`;
  ctx.fillStyle = palette.textPrimary;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    truncateText(ctx, config.leftName || 'Option A', Math.max(60 * s, leftTextMaxW)),
    padX + 24 * s,
    cardsY + cardsH * 0.38
  );
  ctx.font = `600 ${Math.round((isPortrait ? 20 : 17) * s)}px ${FONT_MONO}`;
  ctx.fillStyle = palette.accent;
  ctx.fillText(
    truncateText(ctx, config.leftTag || 'Contender A', Math.max(60 * s, leftTextMaxW)),
    padX + 24 * s,
    cardsY + cardsH * 0.71
  );

  // Live Score Tally Box with generous breathing room from center VS medallion
  const leftScoreX = padX + halfW - scoreBoxW - scoreMedallionMargin;
  const scoreY = cardsY + (cardsH - scoreBoxH) / 2;
  roundRectPath(ctx, leftScoreX, scoreY, scoreBoxW, scoreBoxH, 14 * s);
  ctx.fillStyle = hexToRgba(palette.accent, leftWinsCount > 0 ? (tokens.isLight ? 0.16 : 0.24) : 0.07);
  ctx.fill();
  ctx.lineWidth = Math.max(1, 1.4 * s);
  ctx.strokeStyle = hexToRgba(palette.accent, leftWinsCount > 0 ? 0.58 : 0.24);
  ctx.stroke();
  ctx.font = `800 ${Math.round((isPortrait ? 28 : 24) * s)}px ${FONT_MONO}`;
  ctx.fillStyle = leftWinsCount > 0 ? palette.textPrimary : palette.textMuted;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(leftWinsCount), leftScoreX + scoreBoxW / 2, scoreY + scoreBoxH / 2 + 1 * s);
  ctx.restore();

  // Right Contender Card (accentSecondary — distinct color pair)
  const rightX = padX + halfW + splitGap;
  ctx.save();
  ctx.globalAlpha = clamp01(rightEnter);
  ctx.translate((1 - rightEnter) * 32 * motion.travelScale * s, 0);
  roundRectPath(ctx, rightX, cardsY, halfW, cardsH, 22 * s);
  if (tokens.isLight) {
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.fillStyle = hexToRgba(palette.accentSecondary, 0.08);
    ctx.fill();
  } else {
    ctx.fillStyle = hexToRgba(palette.accentSecondary, 0.13);
    ctx.fill();
  }
  ctx.lineWidth = Math.max(1.5, 2.2 * s);
  ctx.strokeStyle = hexToRgba(palette.accentSecondary, tokens.isLight ? 0.52 : 0.58);
  ctx.stroke();

  // Right color stripe
  roundRectPath(ctx, rightX + halfW - 6 * s, cardsY + 14 * s, 6 * s, cardsH - 28 * s, 3 * s);
  ctx.fillStyle = palette.accentSecondary;
  ctx.fill();

  const rightTextMaxW = halfW - scoreBoxW - scoreMedallionMargin - 40 * s;
  ctx.font = `800 ${Math.round((isPortrait ? 31 : 26) * s)}px ${FONT_SANS}`;
  ctx.fillStyle = palette.textPrimary;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    truncateText(ctx, config.rightName || 'Option B', Math.max(60 * s, rightTextMaxW)),
    rightX + halfW - 24 * s,
    cardsY + cardsH * 0.38
  );
  ctx.font = `600 ${Math.round((isPortrait ? 20 : 17) * s)}px ${FONT_MONO}`;
  ctx.fillStyle = palette.accentSecondary;
  ctx.fillText(
    truncateText(ctx, config.rightTag || 'Contender B', Math.max(60 * s, rightTextMaxW)),
    rightX + halfW - 24 * s,
    cardsY + cardsH * 0.71
  );

  // Live Score Tally Box with generous breathing room from center VS medallion
  const rightScoreX = rightX + scoreMedallionMargin;
  roundRectPath(ctx, rightScoreX, scoreY, scoreBoxW, scoreBoxH, 14 * s);
  ctx.fillStyle = hexToRgba(palette.accentSecondary, rightWinsCount > 0 ? (tokens.isLight ? 0.16 : 0.24) : 0.07);
  ctx.fill();
  ctx.lineWidth = Math.max(1, 1.4 * s);
  ctx.strokeStyle = hexToRgba(palette.accentSecondary, rightWinsCount > 0 ? 0.58 : 0.24);
  ctx.stroke();
  ctx.font = `800 ${Math.round((isPortrait ? 28 : 24) * s)}px ${FONT_MONO}`;
  ctx.fillStyle = rightWinsCount > 0 ? palette.textPrimary : palette.textMuted;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(rightWinsCount), rightScoreX + scoreBoxW / 2, scoreY + scoreBoxH / 2 + 1 * s);
  ctx.restore();

  // VS Medallion
  const vsP = motion.popEase(segmentProgress(timeSec, 0.36 * motion.speedScale, 0.4 * motion.speedScale));
  const vsR = Math.round((isPortrait ? 33 : 28) * s);
  const vsCx = padX + contentW / 2;
  const vsCy = cardsY + cardsH / 2;
  ctx.save();
  ctx.translate(vsCx, vsCy);
  ctx.scale(0.55 + 0.45 * vsP, 0.55 + 0.45 * vsP);
  ctx.globalAlpha = clamp01(vsP);
  ctx.beginPath();
  ctx.arc(0, 0, vsR, 0, Math.PI * 2);
  ctx.fillStyle = tokens.vsMedallionBg;
  ctx.fill();
  ctx.lineWidth = Math.max(2, 2.8 * s);
  ctx.strokeStyle = tokens.vsMedallionBorder;
  ctx.stroke();
  ctx.font = `800 ${Math.round((isPortrait ? 21 : 18) * s)}px ${FONT_MONO}`;
  ctx.fillStyle = tokens.vsMedallionText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', 0, 1 * s);
  ctx.restore();

  // Metric rows
  const rowsTop = cardsY + cardsH + (isPortrait ? 34 : 22) * s;
  const verdictH = config.verdict.trim() ? Math.round((isPortrait ? 124 : 84) * s) : 0;
  const rowsBottom = height - (isPortrait ? 148 : 112) * s - verdictH - (verdictH ? 22 * s : 0);
  const availH = Math.max(180 * s, rowsBottom - rowsTop);
  const rowGap = (isPortrait ? 22 : 14) * s;
  const rowH = Math.min(
    (isPortrait ? 192 : 116) * s,
    (availH - rowGap * Math.max(0, metrics.length - 1)) / Math.max(1, metrics.length)
  );

  metrics.forEach((m, idx) => {
    const start = rowBaseStart + idx * rowStagger;
    const enter = motion.enterEase(segmentProgress(timeSec, start, 0.42 * motion.speedScale));
    const fillP = motion.barEase(segmentProgress(timeSec, start + 0.14 * motion.speedScale, 0.9 * motion.speedScale));
    const winP = motion.popEase(segmentProgress(timeSec, start + 0.58 * motion.speedScale, 0.35 * motion.speedScale));

    const ry = rowsTop + idx * (rowH + rowGap);
    const winnerColor =
      m.winner === 'left'
        ? palette.accent
        : m.winner === 'right'
          ? palette.accentSecondary
          : palette.surfaceBorder;

    ctx.save();
    ctx.globalAlpha = clamp01(enter);
    ctx.translate(0, (1 - enter) * 22 * motion.travelScale * s);

    roundRectPath(ctx, padX, ry, contentW, rowH, 20 * s);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.lineWidth = Math.max(1, 1.3 * s);
    ctx.strokeStyle =
      m.winner !== 'tie' && winP > 0.1
        ? hexToRgba(winnerColor, tokens.isLight ? 0.36 : 0.28)
        : palette.surfaceBorder;
    ctx.stroke();

    const innerX = padX + 26 * s;
    const innerW = contentW - 52 * s;
    const centerX = padX + contentW / 2;
    const topLineY = ry + rowH * 0.35;

    // Crisp Center Metric Label Pill
    const labelFontSize = Math.round((isPortrait ? 22 : 19) * s);
    ctx.font = `700 ${labelFontSize}px ${FONT_SANS}`;
    const labelText = truncateText(ctx, m.label.toUpperCase(), innerW * 0.36);
    const labelMetricsW = ctx.measureText(labelText).width;
    const labelPillW = labelMetricsW + 26 * s;
    const labelPillH = Math.round((isPortrait ? 38 : 31) * s);

    roundRectPath(
      ctx,
      centerX - labelPillW / 2,
      topLineY - labelPillH / 2,
      labelPillW,
      labelPillH,
      labelPillH / 2
    );
    ctx.fillStyle = tokens.centerPillBg;
    ctx.fill();
    ctx.lineWidth = Math.max(1, 1 * s);
    ctx.strokeStyle = tokens.centerPillBorder;
    ctx.stroke();

    ctx.fillStyle = tokens.centerPillText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, centerX, topLineY + 0.5 * s);

    // Compute available width on each side so value + inline WIN badge NEVER collide
    const winPillW = Math.round((isPortrait ? 64 : 56) * s);
    const winPillH = Math.round((isPortrait ? 28 : 24) * s);
    const winGap = 10 * s;
    const sideAvailW = centerX - labelPillW / 2 - innerX - 16 * s;

    const valFontSize = Math.round((isPortrait ? 33 : 27) * s);
    ctx.font = `800 ${valFontSize}px ${FONT_MONO}`;

    // Left Value + Inline Non-Overlapping WIN Badge
    const leftValMaxW = m.winner === 'left' ? Math.max(40 * s, sideAvailW - winPillW - winGap) : sideAvailW;
    const leftValStr = truncateText(ctx, m.leftDisplay, leftValMaxW);
    const leftValW = ctx.measureText(leftValStr).width;

    ctx.fillStyle = m.winner === 'left' ? palette.textPrimary : tokens.mutedValueInk;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(leftValStr, innerX, topLineY);

    if (m.winner === 'left' && winP > 0.02) {
      const pillX = innerX + leftValW + winGap;
      const pillY = topLineY - winPillH / 2;
      ctx.save();
      ctx.globalAlpha = clamp01(enter) * clamp01(winP);
      ctx.translate(pillX + winPillW / 2, pillY + winPillH / 2);
      const pop = 0.72 + 0.28 * winP;
      ctx.scale(pop, pop);
      roundRectPath(ctx, -winPillW / 2, -winPillH / 2, winPillW, winPillH, winPillH / 2);
      ctx.fillStyle = palette.accent;
      ctx.fill();
      ctx.font = `800 ${Math.round((isPortrait ? 14 : 12) * s)}px ${FONT_MONO}`;
      ctx.fillStyle = tokens.badgeInkOnAccent;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('WIN', 0, 0.5 * s);
      ctx.restore();
    }

    // Right Value + Inline Non-Overlapping WIN Badge
    ctx.font = `800 ${valFontSize}px ${FONT_MONO}`;
    const rightValMaxW = m.winner === 'right' ? Math.max(40 * s, sideAvailW - winPillW - winGap) : sideAvailW;
    const rightValStr = truncateText(ctx, m.rightDisplay, rightValMaxW);
    const rightValW = ctx.measureText(rightValStr).width;

    ctx.fillStyle = m.winner === 'right' ? palette.textPrimary : tokens.mutedValueInk;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(rightValStr, innerX + innerW, topLineY);

    if (m.winner === 'right' && winP > 0.02) {
      const pillX = innerX + innerW - rightValW - winGap - winPillW;
      const pillY = topLineY - winPillH / 2;
      ctx.save();
      ctx.globalAlpha = clamp01(enter) * clamp01(winP);
      ctx.translate(pillX + winPillW / 2, pillY + winPillH / 2);
      const pop = 0.72 + 0.28 * winP;
      ctx.scale(pop, pop);
      roundRectPath(ctx, -winPillW / 2, -winPillH / 2, winPillW, winPillH, winPillH / 2);
      ctx.fillStyle = palette.accentSecondary;
      ctx.fill();
      ctx.font = `800 ${Math.round((isPortrait ? 14 : 12) * s)}px ${FONT_MONO}`;
      ctx.fillStyle = tokens.badgeInkOnAccent;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('WIN', 0, 0.5 * s);
      ctx.restore();
    }

    // Center-Outward Duel Bars
    const barY = ry + rowH * 0.69;
    const barH = Math.round((isPortrait ? 20 : 16) * s);
    const centerGap = 16 * s;
    const sideBarW = (innerW - centerGap) / 2;
    const leftTrackX = innerX;
    const rightTrackX = centerX + centerGap / 2;

    // Left Track
    roundRectPath(ctx, leftTrackX, barY, sideBarW, barH, barH / 2);
    ctx.fillStyle = tokens.trackBg;
    ctx.fill();

    // Left Fill (grows outward from center toward left edge)
    const leftFillW = Math.min(sideBarW, Math.max(barH, sideBarW * clamp01(m.leftScore / 100) * fillP));
    if (fillP > 0.01) {
      const lx = centerX - centerGap / 2 - leftFillW;
      ctx.save();
      if (m.winner === 'left' && !tokens.isLight) {
        ctx.shadowColor = hexToRgba(palette.accent, 0.55);
        ctx.shadowBlur = 14 * s;
      }
      roundRectPath(ctx, lx, barY, leftFillW, barH, barH / 2);
      const lg = ctx.createLinearGradient(centerX - centerGap / 2, 0, lx, 0);
      if (m.winner === 'left') {
        lg.addColorStop(0, hexToRgba(palette.accent, 0.82));
        lg.addColorStop(1, palette.accent);
      } else {
        lg.addColorStop(0, hexToRgba(palette.accent, tokens.isLight ? 0.24 : 0.25));
        lg.addColorStop(1, hexToRgba(palette.accent, tokens.isLight ? 0.38 : 0.42));
      }
      ctx.fillStyle = lg;
      ctx.fill();
      ctx.restore();
    }

    // Right Track
    roundRectPath(ctx, rightTrackX, barY, sideBarW, barH, barH / 2);
    ctx.fillStyle = tokens.trackBg;
    ctx.fill();

    // Right Fill (grows outward from center toward right edge)
    const rightFillW = Math.min(sideBarW, Math.max(barH, sideBarW * clamp01(m.rightScore / 100) * fillP));
    if (fillP > 0.01) {
      ctx.save();
      if (m.winner === 'right' && !tokens.isLight) {
        ctx.shadowColor = hexToRgba(palette.accentSecondary, 0.55);
        ctx.shadowBlur = 14 * s;
      }
      roundRectPath(ctx, rightTrackX, barY, rightFillW, barH, barH / 2);
      const rg = ctx.createLinearGradient(rightTrackX, 0, rightTrackX + rightFillW, 0);
      if (m.winner === 'right') {
        rg.addColorStop(0, hexToRgba(palette.accentSecondary, 0.82));
        rg.addColorStop(1, palette.accentSecondary);
      } else {
        rg.addColorStop(0, hexToRgba(palette.accentSecondary, tokens.isLight ? 0.24 : 0.25));
        rg.addColorStop(1, hexToRgba(palette.accentSecondary, tokens.isLight ? 0.38 : 0.42));
      }
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.restore();
    }

    // Crisp Center Axis Tick
    ctx.fillStyle = tokens.centerAxisInk;
    roundRectPath(ctx, centerX - 1.5 * s, barY - 3 * s, 3 * s, barH + 6 * s, 1.5 * s);
    ctx.fill();

    ctx.restore();
  });

  // Final Verdict Banner with Crisp VERDICT Pill
  if (config.verdict.trim()) {
    const verdictStart = Math.max(1.5, durationSec * 0.65 * Math.min(1, motion.speedScale + 0.15));
    const vp = motion.enterEase(segmentProgress(timeSec, verdictStart, 0.52 * motion.speedScale));
    const vy = rowsBottom + 18 * s;

    ctx.save();
    ctx.globalAlpha = clamp01(vp);
    ctx.translate(0, (1 - vp) * 20 * motion.travelScale * s);
    roundRectPath(ctx, padX, vy, contentW, verdictH, 20 * s);
    if (tokens.isLight) {
      ctx.fillStyle = palette.surface;
      ctx.fill();
    }
    const vg = ctx.createLinearGradient(padX, vy, padX + contentW, vy);
    vg.addColorStop(0, hexToRgba(palette.accent, tokens.isLight ? 0.1 : 0.2));
    vg.addColorStop(1, hexToRgba(palette.accentSecondary, tokens.isLight ? 0.08 : 0.16));
    ctx.fillStyle = vg;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, 2 * s);
    ctx.strokeStyle = hexToRgba(palette.accent, tokens.isLight ? 0.55 : 0.65);
    ctx.stroke();

    const cleanVerdict = config.verdict.replace(/^verdict:\s*/i, '').trim();
    const tagW = Math.round((isPortrait ? 116 : 104) * s);
    const tagH = Math.round((isPortrait ? 30 : 28) * s);

    if (isPortrait) {
      roundRectPath(ctx, padX + contentW / 2 - tagW / 2, vy + 14 * s, tagW, tagH, tagH / 2);
      ctx.fillStyle = palette.accent;
      ctx.fill();
      ctx.font = `800 ${Math.round(14 * s)}px ${FONT_MONO}`;
      ctx.fillStyle = tokens.badgeInkOnAccent;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VERDICT', padX + contentW / 2, vy + 14 * s + tagH / 2 + 0.5 * s);

      ctx.font = `700 ${Math.round(25 * s)}px ${FONT_SANS}`;
      ctx.fillStyle = palette.textPrimary;
      const vLines = wrapLines(ctx, cleanVerdict, contentW - 52 * s, 2);
      const vLH = 31 * s;
      const textTopY = vy + 54 * s;
      vLines.forEach((line, i) => {
        ctx.fillText(line, padX + contentW / 2, textTopY + vLH * (i + 0.45));
      });
    } else {
      const tagX = padX + 24 * s;
      const tagY = vy + (verdictH - tagH) / 2;
      roundRectPath(ctx, tagX, tagY, tagW, tagH, tagH / 2);
      ctx.fillStyle = palette.accent;
      ctx.fill();
      ctx.font = `800 ${Math.round(13 * s)}px ${FONT_MONO}`;
      ctx.fillStyle = tokens.badgeInkOnAccent;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VERDICT', tagX + tagW / 2, tagY + tagH / 2 + 0.5 * s);

      ctx.font = `700 ${Math.round(22 * s)}px ${FONT_SANS}`;
      ctx.fillStyle = palette.textPrimary;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const vTextX = tagX + tagW + 20 * s;
      const vMaxW = padX + contentW - vTextX - 24 * s;
      const vLines = wrapLines(ctx, cleanVerdict, vMaxW, 2);
      const vLH = 27 * s;
      const totalH = vLines.length * vLH;
      vLines.forEach((line, i) => {
        ctx.fillText(line, vTextX, vy + verdictH / 2 - totalH / 2 + vLH * (i + 0.5));
      });
    }
    ctx.restore();
  }

  drawFooterAndWatermark(ctx, palette, tokens, config.source, options, padX, s, timeSec, durationSec);
}

function drawStepExplainer(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  config: StepExplainerConfig,
  palette: ThemePalette,
  tokens: SurfaceTokens,
  motion: MotionProfile,
  options: RenderOptions,
  timeSec: number,
  durationSec: number
): void {
  const { width, height } = options;
  const isPortrait = height > width;
  const s = Math.min(width, height) / 1080;
  const padX = Math.round((isPortrait ? 74 : 104) * s);
  const topY = Math.round((isPortrait ? 124 : 62) * s);
  const contentW = width - padX * 2;

  const afterHeaderY = drawHeader(
    ctx,
    palette,
    tokens,
    motion,
    config.kicker,
    config.title,
    config.subtitle,
    padX,
    topY,
    contentW,
    s,
    isPortrait,
    timeSec
  );

  const steps = config.steps.slice(0, 5);
  if (steps.length === 0) return;

  const calloutH = config.footerCallout.trim() ? Math.round((isPortrait ? 90 : 66) * s) : 0;
  const areaTop = afterHeaderY + (isPortrait ? 46 : 22) * s;
  const areaBottom = height - (isPortrait ? 148 : 110) * s - calloutH - (calloutH ? 20 * s : 0);
  const availH = Math.max(200 * s, areaBottom - areaTop);

  // Beat-synced timeline budget scaled by motion feel
  const firstStepStart = 0.48 * motion.speedScale;
  const revealBudget = Math.max(2.2, durationSec * 0.62 * Math.min(1, motion.speedScale + 0.14));
  const stepInterval = revealBudget / Math.max(1, steps.length);
  const finaleStart = firstStepStart + steps.length * stepInterval;
  const finaleLift = easeOutCubic(segmentProgress(timeSec, finaleStart, 0.5));

  const getStepMotion = (idx: number) => {
    const start = firstStepStart + idx * stepInterval;
    const beatEnd = start + stepInterval;
    const enterP = motion.enterEase(segmentProgress(timeSec, start, 0.46 * motion.speedScale));
    const badgePop = motion.popEase(segmentProgress(timeSec, start, 0.42 * motion.speedScale));
    const rippleP = segmentProgress(timeSec, start + 0.04, 0.62 * motion.speedScale);
    const headP = easeOutCubic(segmentProgress(timeSec, start + 0.05, 0.34 * motion.speedScale));
    const detailP = easeOutCubic(segmentProgress(timeSec, start + 0.15 * motion.speedScale, 0.4 * motion.speedScale));
    const focusIn = easeOutCubic(segmentProgress(timeSec, start, 0.28 * motion.speedScale));
    const focusOut =
      idx < steps.length - 1
        ? easeInOutQuart(segmentProgress(timeSec, beatEnd - 0.14, 0.34))
        : easeInOutQuart(segmentProgress(timeSec, finaleStart, 0.42));
    const activeFocus = clamp01(focusIn * (1 - focusOut));
    const doneWeight = clamp01(focusOut);
    const beatProgress = clamp01(
      segmentProgress(timeSec, start + 0.08, Math.max(0.38, stepInterval - 0.12))
    );
    const sheenP = segmentProgress(timeSec, start + 0.08, 0.7 * motion.speedScale);
    return {
      start,
      enterP,
      badgePop,
      rippleP,
      headP,
      detailP,
      activeFocus,
      doneWeight,
      beatProgress,
      sheenP,
    };
  };

  if (isPortrait) {
    // 9:16 Portrait: Beat-Synced Vertical Spine + Travelling Spark + Lifting Spotlight Cards
    const gap = 24 * s;
    const cardH = Math.min(220 * s, (availH - gap * (steps.length - 1)) / steps.length);
    const spineX = padX + 36 * s;
    const cardX = padX + 94 * s;
    const cardW = contentW - 94 * s;

    const nodeYs = steps.map((_, idx) => areaTop + idx * (cardH + gap) + cardH / 2);

    if (steps.length > 1) {
      ctx.save();
      ctx.strokeStyle = tokens.railIdle;
      ctx.lineWidth = Math.max(2.5, 4 * s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(spineX, nodeYs[0]);
      ctx.lineTo(spineX, nodeYs[nodeYs.length - 1]);
      ctx.stroke();

      for (let i = 0; i < steps.length - 1; i++) {
        const y0 = nodeYs[i];
        const y1 = nodeYs[i + 1];
        const segStart = firstStepStart + i * stepInterval + stepInterval * 0.56;
        const segDur = Math.max(0.24, stepInterval * 0.44);
        const segP = easeInOutQuart(segmentProgress(timeSec, segStart, segDur));
        if (segP <= 0.005) continue;

        const curY = y0 + (y1 - y0) * segP;
        const grad = ctx.createLinearGradient(0, y0, 0, y1);
        grad.addColorStop(0, palette.accent);
        grad.addColorStop(1, palette.accentSecondary);
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(3, 4.5 * s);
        ctx.beginPath();
        ctx.moveTo(spineX, y0);
        ctx.lineTo(spineX, curY);
        ctx.stroke();

        if (segP > 0.03 && segP < 0.97) {
          ctx.save();
          ctx.shadowColor = palette.accentSecondary;
          ctx.shadowBlur = 16 * s;
          ctx.beginPath();
          ctx.arc(spineX, curY, 6.5 * s, 0, Math.PI * 2);
          ctx.fillStyle = tokens.sparkFill;
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    steps.forEach((step, idx) => {
      const m = getStepMotion(idx);
      const cy = areaTop + idx * (cardH + gap);
      const midY = nodeYs[idx];
      const highlightStrength = Math.max(m.activeFocus, finaleLift * 0.42);

      // Node Ring Ripple on arrival
      if (m.rippleP > 0.01 && m.rippleP < 0.99) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(spineX, midY, (26 + m.rippleP * 24) * s, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(palette.accent, (1 - m.rippleP) * 0.65);
        ctx.lineWidth = Math.max(1.5, 2.5 * s);
        ctx.stroke();
        ctx.restore();
      }

      // Timeline Node
      ctx.save();
      ctx.translate(spineX, midY);
      const nodeScale = m.enterP > 0.01 ? 0.55 + 0.45 * m.badgePop : 0.85;
      ctx.scale(nodeScale, nodeScale);
      ctx.globalAlpha = Math.max(0.32, clamp01(m.enterP));
      ctx.beginPath();
      ctx.arc(0, 0, 26 * s, 0, Math.PI * 2);
      if (m.enterP > 0.1) {
        ctx.fillStyle =
          m.activeFocus > 0.25
            ? palette.accent
            : hexToRgba(palette.accent, tokens.isLight ? 0.14 : 0.24);
        if (m.activeFocus > 0.1 && !tokens.isLight) {
          ctx.shadowColor = hexToRgba(palette.accent, 0.7 * m.activeFocus);
          ctx.shadowBlur = 24 * s;
        }
      } else {
        ctx.fillStyle = tokens.idleNodeBg;
      }
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, 2.2 * s);
      ctx.strokeStyle =
        m.enterP > 0.1
          ? hexToRgba(palette.accent, 0.65 + 0.35 * m.activeFocus)
          : tokens.idleNodeBorder;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.font = `800 ${Math.round(19 * s)}px ${FONT_MONO}`;
      ctx.fillStyle =
        m.activeFocus > 0.25
          ? tokens.badgeInkOnAccent
          : m.enterP > 0.1
            ? palette.textPrimary
            : palette.textMuted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(step.badge || `0${idx + 1}`, 0, 0.5 * s);
      ctx.restore();

      // Step Card
      ctx.save();
      ctx.globalAlpha =
        clamp01(m.enterP) *
        (0.76 + 0.24 * Math.max(m.activeFocus, finaleLift * 0.85, m.doneWeight * 0.45));
      const cardCenterX = cardX + cardW / 2;
      const cardCenterY = cy + cardH / 2;
      ctx.translate(cardCenterX + (1 - m.enterP) * 32 * motion.travelScale * s, cardCenterY);
      const liftScale = 1 + motion.liftScale * m.activeFocus;
      ctx.scale(liftScale, liftScale);
      ctx.translate(-cardCenterX, -cardCenterY);

      roundRectPath(ctx, cardX, cy, cardW, cardH, 22 * s);
      if (tokens.isLight) {
        ctx.fillStyle = palette.surface;
        ctx.fill();
        if (highlightStrength > 0.02) {
          ctx.fillStyle = hexToRgba(palette.accent, 0.055 * highlightStrength);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = hexToRgba(palette.accent, 0.04 + 0.1 * highlightStrength);
        ctx.fill();
        ctx.fillStyle = palette.surface;
        ctx.fill();
      }
      ctx.lineWidth = Math.max(1.2, (1.3 + 1.1 * highlightStrength) * s);
      ctx.strokeStyle =
        highlightStrength > 0.05
          ? hexToRgba(palette.accent, 0.22 + 0.52 * highlightStrength)
          : palette.surfaceBorder;
      ctx.stroke();

      // Clipped interior container guarantees accents, sheen, progress bar, AND text stay inside card bounds
      ctx.save();
      roundRectPath(ctx, cardX, cy, cardW, cardH, 22 * s);
      ctx.clip();

      // Illuminated left accent bar
      ctx.fillStyle = hexToRgba(palette.accent, 0.28 + 0.72 * highlightStrength);
      ctx.fillRect(cardX, cy, 6 * s, cardH);

      // Diagonal light sheen sweep
      if (m.sheenP > 0.02 && m.sheenP < 0.98) {
        const sheenX = cardX - cardW * 0.35 + cardW * 1.7 * m.sheenP;
        const sheenGrad = ctx.createLinearGradient(sheenX - 60 * s, cy, sheenX + 60 * s, cy + cardH);
        sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sheenGrad.addColorStop(0.5, tokens.sheenColor);
        sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(cardX, cy, cardW, cardH);
      }

      // Live thin beat-progress bar along bottom edge while active
      if (m.activeFocus > 0.05) {
        ctx.save();
        const barGrad = ctx.createLinearGradient(cardX, 0, cardX + cardW, 0);
        barGrad.addColorStop(0, palette.accent);
        barGrad.addColorStop(1, palette.accentSecondary);
        ctx.fillStyle = barGrad;
        ctx.globalAlpha = m.activeFocus * 0.92;
        ctx.fillRect(cardX, cy + cardH - 4 * s, cardW * m.beatProgress, 4 * s);
        ctx.restore();
      }

      // Layered Staggered Typography (explicitly left/top aligned on BOTH heading and detail)
      const textX = cardX + 30 * s;
      const textMaxW = cardW - 56 * s;

      ctx.save();
      ctx.globalAlpha = clamp01(m.headP);
      ctx.translate(0, (1 - m.headP) * 10 * s);
      ctx.font = `800 ${Math.round(31 * s)}px ${FONT_SANS}`;
      ctx.fillStyle = palette.textPrimary;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(truncateText(ctx, step.heading, textMaxW), textX, cy + 26 * s);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = clamp01(m.detailP);
      ctx.translate(0, (1 - m.detailP) * 10 * s);
      ctx.font = `500 ${Math.round(23 * s)}px ${FONT_SANS}`;
      ctx.fillStyle = palette.textMuted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const lines = wrapLines(ctx, step.detail, textMaxW, 2);
      lines.forEach((line, li) => {
        ctx.fillText(line, textX, cy + 72 * s + li * 31 * s);
      });
      ctx.restore();

      ctx.restore(); // end interior clip
      ctx.restore();
    });
  } else {
    // 16:9 Landscape: Synced Horizontal Progress Rail across Top + Connected Spotlight Grid Below
    const railH = Math.round(68 * s);
    const railY = areaTop + 26 * s;
    const railPadX = Math.round(78 * s);
    const railLeft = padX + railPadX;
    const railRight = padX + contentW - railPadX;
    const nodeXs = steps.map((_, idx) =>
      steps.length === 1
        ? padX + contentW / 2
        : railLeft + ((railRight - railLeft) * idx) / (steps.length - 1)
    );

    if (steps.length > 1) {
      ctx.save();
      ctx.strokeStyle = tokens.railIdle;
      ctx.lineWidth = Math.max(2.5, 4 * s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(nodeXs[0], railY);
      ctx.lineTo(nodeXs[nodeXs.length - 1], railY);
      ctx.stroke();

      for (let i = 0; i < steps.length - 1; i++) {
        const x0 = nodeXs[i];
        const x1 = nodeXs[i + 1];
        const segStart = firstStepStart + i * stepInterval + stepInterval * 0.56;
        const segDur = Math.max(0.24, stepInterval * 0.44);
        const segP = easeInOutQuart(segmentProgress(timeSec, segStart, segDur));
        if (segP <= 0.005) continue;

        const curX = x0 + (x1 - x0) * segP;
        const grad = ctx.createLinearGradient(x0, 0, x1, 0);
        grad.addColorStop(0, palette.accent);
        grad.addColorStop(1, palette.accentSecondary);
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(3, 4.5 * s);
        ctx.beginPath();
        ctx.moveTo(x0, railY);
        ctx.lineTo(curX, railY);
        ctx.stroke();

        if (segP > 0.03 && segP < 0.97) {
          ctx.save();
          ctx.shadowColor = palette.accentSecondary;
          ctx.shadowBlur = 16 * s;
          ctx.beginPath();
          ctx.arc(curX, railY, 6 * s, 0, Math.PI * 2);
          ctx.fillStyle = tokens.sparkFill;
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    // Rail nodes synced to each step beat
    steps.forEach((step, idx) => {
      const m = getStepMotion(idx);
      const nx = nodeXs[idx];

      if (m.rippleP > 0.01 && m.rippleP < 0.99) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(nx, railY, (22 + m.rippleP * 20) * s, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(palette.accent, (1 - m.rippleP) * 0.65);
        ctx.lineWidth = Math.max(1.5, 2.2 * s);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(nx, railY);
      const nodeScale = m.enterP > 0.01 ? 0.6 + 0.4 * m.badgePop : 0.85;
      ctx.scale(nodeScale, nodeScale);
      ctx.globalAlpha = Math.max(0.35, clamp01(m.enterP));
      ctx.beginPath();
      ctx.arc(0, 0, 22 * s, 0, Math.PI * 2);
      if (m.enterP > 0.1) {
        ctx.fillStyle =
          m.activeFocus > 0.25
            ? palette.accent
            : hexToRgba(palette.accent, tokens.isLight ? 0.14 : 0.22);
        if (m.activeFocus > 0.1 && !tokens.isLight) {
          ctx.shadowColor = hexToRgba(palette.accent, 0.72 * m.activeFocus);
          ctx.shadowBlur = 20 * s;
        }
      } else {
        ctx.fillStyle = tokens.idleNodeBg;
      }
      ctx.fill();
      ctx.lineWidth = Math.max(1.4, 2 * s);
      ctx.strokeStyle =
        m.enterP > 0.1
          ? hexToRgba(palette.accent, 0.62 + 0.38 * m.activeFocus)
          : tokens.idleNodeBorder;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.font = `800 ${Math.round(16 * s)}px ${FONT_MONO}`;
      ctx.fillStyle =
        m.activeFocus > 0.25
          ? tokens.badgeInkOnAccent
          : m.enterP > 0.1
            ? palette.textPrimary
            : palette.textMuted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(step.badge || `0${idx + 1}`, 0, 0.5 * s);
      ctx.restore();
    });

    // Connected Cards Grid Below the Rail (clean breathing room below rail nodes)
    const gridTop = areaTop + railH + 14 * s;
    const gridAvailH = Math.max(160 * s, areaBottom - gridTop);
    const cols = steps.length <= 3 ? steps.length : 2;
    const rows = Math.ceil(steps.length / cols);
    const gapX = 24 * s;
    const gapY = 20 * s;
    const cardW = (contentW - gapX * (cols - 1)) / cols;
    const cardH = Math.min(230 * s, (gridAvailH - gapY * (rows - 1)) / rows);

    steps.forEach((step, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const m = getStepMotion(idx);
      const highlightStrength = Math.max(m.activeFocus, finaleLift * 0.42);

      const cx = padX + col * (cardW + gapX);
      const cy = gridTop + row * (cardH + gapY);

      ctx.save();
      ctx.globalAlpha =
        clamp01(m.enterP) *
        (0.76 + 0.24 * Math.max(m.activeFocus, finaleLift * 0.85, m.doneWeight * 0.45));
      const midX = cx + cardW / 2;
      const midY = cy + cardH / 2;
      ctx.translate(midX, midY + (1 - m.enterP) * 24 * motion.travelScale * s);
      const liftScale = 1 + motion.liftScale * m.activeFocus;
      ctx.scale(liftScale, liftScale);
      ctx.translate(-midX, -midY);

      roundRectPath(ctx, cx, cy, cardW, cardH, 20 * s);
      if (tokens.isLight) {
        ctx.fillStyle = palette.surface;
        ctx.fill();
        if (highlightStrength > 0.02) {
          ctx.fillStyle = hexToRgba(palette.accent, 0.055 * highlightStrength);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = hexToRgba(palette.accent, 0.035 + 0.095 * highlightStrength);
        ctx.fill();
        ctx.fillStyle = palette.surface;
        ctx.fill();
      }
      ctx.lineWidth = Math.max(1.2, (1.3 + 1.1 * highlightStrength) * s);
      ctx.strokeStyle =
        highlightStrength > 0.05
          ? hexToRgba(palette.accent, 0.22 + 0.52 * highlightStrength)
          : palette.surfaceBorder;
      ctx.stroke();

      // Clipped interior container keeps accent bar, sheen, beat bar, AND all text strictly inside card
      ctx.save();
      roundRectPath(ctx, cx, cy, cardW, cardH, 20 * s);
      ctx.clip();

      ctx.fillStyle = hexToRgba(palette.accent, 0.28 + 0.72 * highlightStrength);
      ctx.fillRect(cx, cy, 5.5 * s, cardH);

      if (m.sheenP > 0.02 && m.sheenP < 0.98) {
        const sheenX = cx - cardW * 0.35 + cardW * 1.7 * m.sheenP;
        const sheenGrad = ctx.createLinearGradient(sheenX - 60 * s, cy, sheenX + 60 * s, cy + cardH);
        sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sheenGrad.addColorStop(0.5, tokens.sheenColor);
        sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(cx, cy, cardW, cardH);
      }

      if (m.activeFocus > 0.05) {
        ctx.save();
        const barGrad = ctx.createLinearGradient(cx, 0, cx + cardW, 0);
        barGrad.addColorStop(0, palette.accent);
        barGrad.addColorStop(1, palette.accentSecondary);
        ctx.fillStyle = barGrad;
        ctx.globalAlpha = m.activeFocus * 0.92;
        ctx.fillRect(cx, cy + cardH - 4 * s, cardW * m.beatProgress, 4 * s);
        ctx.restore();
      }

      // Badge pill (isolated with save/restore so center alignment NEVER leaks into text below)
      const badgeW = 48 * s;
      const badgeH = 30 * s;
      ctx.save();
      roundRectPath(ctx, cx + 24 * s, cy + 18 * s, badgeW, badgeH, 9 * s);
      ctx.fillStyle =
        m.activeFocus > 0.25
          ? palette.accent
          : hexToRgba(palette.accent, tokens.isLight ? 0.14 : 0.22);
      ctx.fill();
      ctx.font = `800 ${Math.round(16 * s)}px ${FONT_MONO}`;
      ctx.fillStyle = m.activeFocus > 0.25 ? tokens.badgeInkOnAccent : palette.textPrimary;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        step.badge || `0${idx + 1}`,
        cx + 24 * s + badgeW / 2,
        cy + 18 * s + badgeH / 2 + 0.5 * s
      );
      ctx.restore();

      // Staggered Heading (explicitly left/top aligned)
      const textX = cx + 24 * s;
      const textMaxW = cardW - 48 * s;
      ctx.save();
      ctx.globalAlpha = clamp01(m.headP);
      ctx.translate(0, (1 - m.headP) * 9 * s);
      ctx.font = `800 ${Math.round(25 * s)}px ${FONT_SANS}`;
      ctx.fillStyle = palette.textPrimary;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(truncateText(ctx, step.heading, textMaxW), textX, cy + 58 * s);
      ctx.restore();

      // Staggered Detail (explicitly left/top aligned so it stays cleanly inside the card)
      const detailTopY = cy + 94 * s;
      const detailLineH = 26 * s;
      const maxDetailLines = Math.max(1, Math.min(3, Math.floor((cy + cardH - 14 * s - detailTopY) / detailLineH)));
      ctx.save();
      ctx.globalAlpha = clamp01(m.detailP);
      ctx.translate(0, (1 - m.detailP) * 9 * s);
      ctx.font = `500 ${Math.round(19.5 * s)}px ${FONT_SANS}`;
      ctx.fillStyle = palette.textMuted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const lines = wrapLines(ctx, step.detail, textMaxW, maxDetailLines);
      lines.forEach((line, li) => {
        ctx.fillText(line, textX, detailTopY + li * detailLineH);
      });
      ctx.restore();

      ctx.restore(); // end interior clip
      ctx.restore();
    });
  }

  // Footer callout pill with clean finale entrance
  if (config.footerCallout.trim()) {
    const calloutStart = Math.max(1.5, finaleStart - 0.15);
    const cp = motion.enterEase(segmentProgress(timeSec, calloutStart, 0.5 * motion.speedScale));
    const cy = areaBottom + 16 * s;

    ctx.save();
    ctx.globalAlpha = clamp01(cp);
    ctx.translate(0, (1 - cp) * 18 * motion.travelScale * s);
    roundRectPath(ctx, padX, cy, contentW, calloutH, 18 * s);
    if (tokens.isLight) {
      ctx.fillStyle = palette.surface;
      ctx.fill();
    }
    const cg = ctx.createLinearGradient(padX, cy, padX + contentW, cy);
    cg.addColorStop(0, hexToRgba(palette.accent, tokens.isLight ? 0.1 : 0.16));
    cg.addColorStop(1, hexToRgba(palette.accentSecondary, tokens.isLight ? 0.1 : 0.18));
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.lineWidth = Math.max(1.4, 1.8 * s);
    ctx.strokeStyle = hexToRgba(palette.accentSecondary, tokens.isLight ? 0.45 : 0.52);
    ctx.stroke();

    ctx.font = `700 ${Math.round((isPortrait ? 25 : 21) * s)}px ${FONT_SANS}`;
    ctx.fillStyle = palette.textPrimary;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      truncateText(ctx, config.footerCallout, contentW - 48 * s),
      padX + contentW / 2,
      cy + calloutH / 2
    );
    ctx.restore();
  }

  drawFooterAndWatermark(ctx, palette, tokens, config.source, options, padX, s, timeSec, durationSec);
}

/**
 * Pure deterministic frame renderer.
 * Given identical (state, timeSec, options), live preview and exported MP4 frames are pixel-identical.
 */
export function drawFrame(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  state: StudioState,
  timeSec: number,
  options: RenderOptions
): void {
  const { width, height } = options;
  const palette = getEffectivePalette(state);
  const tokens = getSurfaceTokens(palette);
  const motion = getMotionProfile(state.motionStyle);
  const clampedTime = Math.max(0, Math.min(state.durationSec, timeSec));

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  drawBackdrop(ctx, palette, tokens, width, height, clampedTime, state.durationSec);

  if (state.template === 'bar-showdown') {
    drawBarShowdown(ctx, state.barShowdown, palette, tokens, motion, options, clampedTime, state.durationSec);
  } else if (state.template === 'head-to-head') {
    drawHeadToHead(ctx, state.headToHead, palette, tokens, motion, options, clampedTime, state.durationSec);
  } else {
    drawStepExplainer(ctx, state.stepExplainer, palette, tokens, motion, options, clampedTime, state.durationSec);
  }

  ctx.restore();
}
