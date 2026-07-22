import { renderToBuffer } from "@react-pdf/renderer";
import { PDFDocument } from "pdf-lib";
import type { Resume } from "@/lib/resume-schema/schema";
import { ResumeDocument } from "../pdf/ResumeDocument";

/**
 * Renders a resume to a PDF buffer at a given shrink level, using only the
 * built-in Helvetica font family (no font registration required — safe to
 * run in any Node.js environment, including serverless).
 */
export async function renderPdfBuffer(resume: Resume, level: number): Promise<Buffer> {
  const buffer = await renderToBuffer(ResumeDocument({ resume, level }));
  return buffer as unknown as Buffer;
}

/** Returns the number of pages in a rendered PDF buffer. */
export async function getPageCount(buffer: Buffer): Promise<number> {
  const doc = await PDFDocument.load(buffer);
  return doc.getPageCount();
}
