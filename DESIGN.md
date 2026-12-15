# StatReel Design System (`DESIGN.md`)

## Surface Mode
- **Mode:** Crisp Light Creative Workstation with **Deep Slate Light Mat** stage separation.
- **Principle:** Three deliberate tonal registers keep the workspace energetic and high-contrast:
  1. **Chrome & Section Cards (`#FFFFFF`)**: Slim header, elevated inspector cards, inputs, floating stage quick-bar, and transport bar.
  2. **Tinted Architect Sidebar (`#F1F5F9` / `bg-slate-100`)**: Cool slate editor canvas so white section cards and inputs pop with crisp depth.
  3. **Deep Slate Light Mat (`#DCE3EC`)**: Richer architectural slate drafting mat with subtle dot-grid framing the dark charcoal Studio Monitor bezel (`#09090B`).

## Instant-Edit Visual Flow (Zero-Click Data Entry)
1. **Compact 3-Column Visual Template Strip:** Always pinned at the top of the left sidebar (`grid-cols-3`, ~88px tall) with dark vector miniature previews so users see every template visually without pushing form inputs below the fold.
2. **Immediate Data Entry (`Content` default):** Title & Hook and Chart Data / Metrics / Steps sit immediately below the template strip on initial load, paired with a secondary `Timing & Brand` tab.
3. **Unclipped 2×2 Visual Examples Popover:** Accessible from the centered `Examples · <Preset Name> ▾` pill in the slim top header, opening a rich 2×2 dark-thumbnail gallery cleanly above the workspace.
4. **Live Stage Controls & Export:** Floating Stage Quick-Bar (`9:16 / 16:9` + live dual-tone palette dots), responsive Studio Monitor bezel with instant `Replay`, template-synced timeline phase markers, and Vermilion (`#EA580C`) `Export MP4` CTA.

## Typography & Layout Guardrails
- **UI Sans:** `Plus Jakarta Sans` (`500–700` legibility)
- **Telemetry / Numbers:** `JetBrains Mono` with `tabular-nums`
- Never include width utilities (`w-full`) inside shared input class constants (`INPUT_BASE`) so flex-row inputs (`flex-1` + `w-20 shrink-0`) never collapse each other in Tailwind v4.
