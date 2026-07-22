/**
 * Public surface of the render module. Consumers outside `src/lib/render`
 * should import from here rather than reaching into subpaths directly.
 */

export { fitResumeToPage } from "./fit/onePageFit";
export type { FitReport, FitResult } from "./fit/onePageFit";

export { buildResumeDocx } from "./docx/buildDocx";

export { renderPdfBuffer, getPageCount } from "./fit/measure";
