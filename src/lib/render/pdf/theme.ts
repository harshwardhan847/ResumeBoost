/**
 * Typography/layout tokens for the ATS-safe PDF renderer, parameterized by a
 * "shrink level" from 0 (roomiest) to 4 (tightest). The one-page fit
 * algorithm (`src/lib/render/fit/onePageFit.ts`) walks levels 0 -> 4 looking
 * for the loosest preset that still fits a resume on a single page.
 */

export interface RenderPreset {
  level: number;
  /** Base body font size, in pt. */
  fontSize: number;
  /** Unitless line-height multiplier (react-pdf `lineHeight`). */
  lineHeight: number;
  /** Vertical gap between sections, in pt. */
  sectionGap: number;
  /** Page margin (all sides), in pt. */
  margin: number;
}

const PRESETS: RenderPreset[] = [
  { level: 0, fontSize: 10.5, lineHeight: 1.35, sectionGap: 14, margin: 36 },
  { level: 1, fontSize: 10, lineHeight: 1.3, sectionGap: 12, margin: 32 },
  { level: 2, fontSize: 9.5, lineHeight: 1.25, sectionGap: 10, margin: 28 },
  { level: 3, fontSize: 9, lineHeight: 1.2, sectionGap: 8, margin: 24 },
  { level: 4, fontSize: 8.5, lineHeight: 1.15, sectionGap: 6, margin: 20 },
];

/** Highest valid shrink level (inclusive). */
export const MAX_SHRINK_LEVEL = PRESETS.length - 1;

/**
 * Returns the layout preset for a given shrink level, clamped to the valid
 * range [0, MAX_SHRINK_LEVEL].
 */
export function getPreset(level: number): RenderPreset {
  const clamped = Math.max(0, Math.min(MAX_SHRINK_LEVEL, Math.round(level)));
  return PRESETS[clamped];
}
