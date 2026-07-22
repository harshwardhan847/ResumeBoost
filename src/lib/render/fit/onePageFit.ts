import type { Resume } from "@/lib/resume-schema/schema";
import { getPageCount, renderPdfBuffer } from "./measure";
import { applyTrim, pickLowestPriorityTrimmableItem } from "./presets";
import { MAX_SHRINK_LEVEL } from "../pdf/theme";

export interface FitReport {
  /** The shrink level (0..MAX_SHRINK_LEVEL) the final render used. */
  appliedLevel: number;
  /** IDs of every item removed/collapsed during the trim loop, in removal order. */
  trimmedItemIds: string[];
  /** Set only when content could not be made to fit one page even at max shrink + full trim. */
  warning?: string;
}

export interface FitResult {
  pdfBuffer: Buffer;
  resume: Resume;
  pageCount: number;
  fitReport: FitReport;
}

/**
 * Makes a resume fit on exactly one page (ATS-safe PDF), or — for CV mode —
 * simply renders it as-is across as many pages as it naturally takes.
 *
 * Algorithm (resume mode):
 *   1. Try shrink levels 0 -> MAX_SHRINK_LEVEL in order (roomiest first);
 *      stop at the first level whose render is <= 1 page.
 *   2. If still > 1 page at the tightest level, enter the trim loop: repeatedly
 *      remove the single lowest-priority trimmable item (see
 *      `pickLowestPriorityTrimmableItem` for the exact stage ordering and
 *      guardrails), re-rendering + re-measuring at the tightest level after
 *      each removal, until it fits or nothing is left to trim.
 *   3. If content still exceeds one page after exhausting all trimming, return
 *      the best attempt (tightest level, fully trimmed) with a warning flag —
 *      this function never throws for a too-long resume.
 */
export async function fitResumeToPage(resume: Resume): Promise<FitResult> {
  if (resume.meta.mode === "cv") {
    // CVs are allowed to span multiple pages: no shrinking, no trimming.
    const level = 0;
    const pdfBuffer = await renderPdfBuffer(resume, level);
    const pageCount = await getPageCount(pdfBuffer);
    return {
      pdfBuffer,
      resume,
      pageCount,
      fitReport: { appliedLevel: level, trimmedItemIds: [] },
    };
  }

  // Resume mode: try each shrink level, roomiest first.
  for (let level = 0; level <= MAX_SHRINK_LEVEL; level++) {
    const pdfBuffer = await renderPdfBuffer(resume, level);
    const pageCount = await getPageCount(pdfBuffer);
    if (pageCount <= 1) {
      return {
        pdfBuffer,
        resume,
        pageCount,
        fitReport: { appliedLevel: level, trimmedItemIds: [] },
      };
    }
  }

  // Still doesn't fit at the tightest level — start trimming content.
  const trimmedItemIds: string[] = [];
  let workingResume = resume;
  let pdfBuffer = await renderPdfBuffer(workingResume, MAX_SHRINK_LEVEL);
  let pageCount = await getPageCount(pdfBuffer);

  while (pageCount > 1) {
    const target = pickLowestPriorityTrimmableItem(workingResume);
    if (!target) break; // nothing left to trim
    workingResume = applyTrim(workingResume, target);
    trimmedItemIds.push(target.id);
    pdfBuffer = await renderPdfBuffer(workingResume, MAX_SHRINK_LEVEL);
    pageCount = await getPageCount(pdfBuffer);
  }

  const fitReport: FitReport = {
    appliedLevel: MAX_SHRINK_LEVEL,
    trimmedItemIds,
  };
  if (pageCount > 1) {
    fitReport.warning = "CONTENT_EXCEEDS_ONE_PAGE_AT_MINIMUM";
  }

  return { pdfBuffer, resume: workingResume, pageCount, fitReport };
}
