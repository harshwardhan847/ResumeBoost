/**
 * Barrel + dispatcher for deterministic (non-AI) resume text extraction.
 */
import { extractDocxText } from "./extractDocxText";
import { extractPdfText } from "./extractPdfText";

export { extractDocxText } from "./extractDocxText";
export { extractPdfText } from "./extractPdfText";

export type ResumeFileType = "pdf" | "docx";

/**
 * Dispatch to the appropriate deterministic text extractor based on the
 * declared file type. Throws for unsupported types.
 */
export async function extractResumeText(
  buffer: Buffer,
  fileType: ResumeFileType,
): Promise<string> {
  switch (fileType) {
    case "pdf":
      return extractPdfText(buffer);
    case "docx":
      return extractDocxText(buffer);
    default: {
      const exhaustiveCheck: never = fileType;
      throw new Error(`Unsupported resume file type: ${exhaustiveCheck}`);
    }
  }
}
