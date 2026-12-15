import type { TemplateId } from '../types/studio';

interface TemplateMiniPreviewProps {
  template: TemplateId;
  accent: string;
  accentSecondary: string;
  compact?: boolean;
}

export function TemplateMiniPreview({
  template,
  accent,
  accentSecondary,
  compact = false,
}: TemplateMiniPreviewProps) {
  if (template === 'bar-showdown') {
    return (
      <svg viewBox="0 0 110 64" className="h-full w-full" fill="none" aria-hidden="true">
        <rect x="2" y="3" width="38" height="4" rx="2" fill="#F8FAFC" fillOpacity="0.88" />
        <rect x="2" y="10" width="24" height="2.5" rx="1.25" fill="#94A3B8" fillOpacity="0.55" />

        {/* Bar 1 (Leader) */}
        <rect
          x="2"
          y="19"
          width="106"
          height="12"
          rx="3.5"
          fill={accent}
          fillOpacity="0.16"
          stroke={accent}
          strokeOpacity="0.5"
          strokeWidth="0.8"
        />
        <rect x="6" y="23" width="80" height="4" rx="2" fill={accent} />
        <rect x="92" y="23" width="12" height="4" rx="1.5" fill="#F8FAFC" fillOpacity="0.85" />

        {/* Bar 2 */}
        <rect x="2" y="35" width="106" height="11" rx="3.5" fill="#FFFFFF" fillOpacity="0.06" />
        <rect x="6" y="38.5" width="58" height="4" rx="2" fill={accentSecondary} fillOpacity="0.85" />
        <rect x="93" y="38.5" width="11" height="3.5" rx="1.5" fill="#CBD5E1" fillOpacity="0.7" />

        {/* Bar 3 */}
        {!compact && (
          <>
            <rect x="2" y="50" width="106" height="11" rx="3.5" fill="#FFFFFF" fillOpacity="0.05" />
            <rect x="6" y="53.5" width="38" height="4" rx="2" fill={accentSecondary} fillOpacity="0.55" />
            <rect x="94" y="53.5" width="10" height="3.5" rx="1.5" fill="#94A3B8" fillOpacity="0.6" />
          </>
        )}
      </svg>
    );
  }

  if (template === 'head-to-head') {
    return (
      <svg viewBox="0 0 110 64" className="h-full w-full" fill="none" aria-hidden="true">
        {/* Left & Right Contender Headers */}
        <rect
          x="2"
          y="4"
          width="46"
          height="15"
          rx="4"
          fill={accent}
          fillOpacity="0.22"
          stroke={accent}
          strokeOpacity="0.65"
          strokeWidth="0.9"
        />
        <rect
          x="62"
          y="4"
          width="46"
          height="15"
          rx="4"
          fill={accentSecondary}
          fillOpacity="0.2"
          stroke={accentSecondary}
          strokeOpacity="0.65"
          strokeWidth="0.9"
        />
        <circle
          cx="55"
          cy="11.5"
          r="6"
          fill="#090B10"
          stroke="#FFFFFF"
          strokeOpacity="0.4"
          strokeWidth="0.9"
        />
        <text
          x="55"
          y="13.5"
          textAnchor="middle"
          fill="#F8FAFC"
          fontSize="5"
          fontWeight="800"
          fontFamily="monospace"
        >
          VS
        </text>

        {/* Row 1: Center-outward Duel Gauge (Left wins) */}
        <rect x="2" y="24" width="106" height="16" rx="4" fill="#FFFFFF" fillOpacity="0.06" />
        <rect x="13" y="33" width="39" height="3.5" rx="1.75" fill={accent} />
        <rect x="58" y="33" width="18" height="3.5" rx="1.75" fill={accentSecondary} fillOpacity="0.4" />
        <rect x="54.5" y="31.5" width="1" height="6.5" rx="0.5" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="6" y="27.5" width="14" height="3" rx="1.5" fill="#F8FAFC" fillOpacity="0.9" />
        <rect x="22" y="27" width="11" height="4" rx="2" fill={accent} />

        {/* Row 2: Right wins */}
        <rect x="2" y="44" width="106" height="16" rx="4" fill="#FFFFFF" fillOpacity="0.06" />
        <rect x="33" y="53" width="19" height="3.5" rx="1.75" fill={accent} fillOpacity="0.4" />
        <rect x="58" y="53" width="40" height="3.5" rx="1.75" fill={accentSecondary} />
        <rect x="54.5" y="51.5" width="1" height="6.5" rx="0.5" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="90" y="47.5" width="14" height="3" rx="1.5" fill="#F8FAFC" fillOpacity="0.9" />
        <rect x="76" y="47" width="11" height="4" rx="2" fill={accentSecondary} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 110 64" className="h-full w-full" fill="none" aria-hidden="true">
      {/* Horizontal synced progress rail */}
      <line
        x1="16"
        y1="11"
        x2="94"
        y2="11"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="16"
        y1="11"
        x2="68"
        y2="11"
        stroke={accent}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="11" r="4.5" fill={accent} fillOpacity="0.35" stroke={accent} strokeWidth="1" />
      <circle cx="42" cy="11" r="4.5" fill={accent} fillOpacity="0.35" stroke={accent} strokeWidth="1" />
      <circle cx="68" cy="11" r="5.5" fill={accent} />
      <circle
        cx="94"
        cy="11"
        r="4.5"
        fill="#151923"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="1"
      />

      {/* Connected Cards with Active Spotlight */}
      <rect x="3" y="23" width="49" height="16" rx="4" fill="#FFFFFF" fillOpacity="0.06" />
      <rect x="3" y="23" width="2.5" height="16" rx="1.25" fill={accent} fillOpacity="0.45" />
      <rect x="10" y="28" width="24" height="3" rx="1.5" fill="#E2E8F0" fillOpacity="0.7" />
      <rect x="10" y="33" width="34" height="2" rx="1" fill="#94A3B8" fillOpacity="0.45" />

      {/* Active Spotlight Card */}
      <rect
        x="58"
        y="22"
        width="49"
        height="18"
        rx="4"
        fill={accent}
        fillOpacity="0.16"
        stroke={accent}
        strokeOpacity="0.75"
        strokeWidth="0.9"
      />
      <rect x="58" y="22" width="3" height="18" rx="1.5" fill={accent} />
      <rect x="65" y="27.5" width="26" height="3.2" rx="1.5" fill="#FFFFFF" />
      <rect x="65" y="33" width="34" height="2" rx="1" fill="#CBD5E1" fillOpacity="0.7" />
      <rect x="58" y="38" width="34" height="2" rx="1" fill={accentSecondary} />

      {!compact && (
        <>
          <rect x="3" y="44" width="49" height="15" rx="4" fill="#FFFFFF" fillOpacity="0.05" />
          <rect x="10" y="49" width="22" height="2.8" rx="1.4" fill="#94A3B8" fillOpacity="0.5" />
          <rect x="58" y="44" width="49" height="15" rx="4" fill="#FFFFFF" fillOpacity="0.04" />
          <rect x="65" y="49" width="20" height="2.8" rx="1.4" fill="#94A3B8" fillOpacity="0.35" />
        </>
      )}
    </svg>
  );
}
