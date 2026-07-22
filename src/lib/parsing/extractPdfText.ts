/**
 * Deterministic (non-AI) PDF text extraction.
 *
 * Server-only: reads Node `Buffer`s. Uses `unpdf`, a serverless-friendly
 * build of pdf.js that runs in Node/edge/worker runtimes WITHOUT the browser
 * DOM globals (DOMMatrix, Path2D, ...) that the standard `pdf-parse`/`pdfjs`
 * builds require — those are undefined in the Convex Node runtime, which is
 * where this executes. Do not import this from client components.
 */
export async function extractPdfText(buffer: Buffer): Promise<string> {
  // Dynamic import keeps this a server-only code path and defers evaluation
  // until the action actually runs.
  const { extractText, getDocumentProxy } = await import("unpdf");

  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  // mergePages: true collapses all pages into a single string.
  const { text } = await extractText(pdf, { mergePages: true });
  return text;
}
