/**
 * Deterministic (non-AI) DOCX text extraction.
 *
 * Server-only: this module reads Node `Buffer`s. Do not import this from
 * client components.
 */

/**
 * Extract the raw (unstyled) text content of a DOCX document using mammoth.
 * Mammoth's conversion messages (e.g. unsupported elements) are intentionally
 * discarded here — this is best-effort plain-text extraction, not a full
 * document conversion.
 */
export async function extractDocxText(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}
