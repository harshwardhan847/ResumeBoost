import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ExternalHyperlink,
  BorderStyle,
  AlignmentType,
  LevelFormat,
  convertInchesToTwip,
} from "docx";
import type {
  Resume,
  SectionName,
  Experience,
  Project,
  Education,
  SkillGroup,
  Certification,
  Bullet,
} from "@/lib/resume-schema/schema";
import { getPreset } from "../pdf/theme";

/**
 * Builds a DOCX mirroring the same content, section order, and typography
 * preset as the PDF renderer (`ResumeDocument.tsx`) for a given shrink
 * `level`.
 *
 * IMPORTANT best-effort limitation: unlike the PDF path, this function does
 * NOT independently measure or re-flow content — it simply receives the
 * already-decided `resume` (post-trim) + `level` from `fitResumeToPage` and
 * applies the matching font sizes/spacing. Word's own layout engine (fonts,
 * kerning, hyphenation) differs slightly from react-pdf's, so the exact
 * number of pages a DOCX occupies is NOT guaranteed to be 1 even when the
 * source PDF fit on one page — this is a known, accepted approximation.
 */

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatDate(value?: string | null): string {
  if (!value) return "";
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  const monthIndex = Number(match[2]) - 1;
  const month = MONTHS[monthIndex];
  return month ? `${month} ${match[1]}` : value;
}

function dateRange(start?: string | null, end?: string | null, current?: boolean): string {
  const startStr = formatDate(start);
  const endStr = current || end === null ? "Present" : formatDate(end);
  if (!startStr && !endStr) return "";
  if (!endStr) return startStr;
  return `${startStr} - ${endStr}`;
}

/** pt -> half-points (docx font size unit). */
const pt2hp = (pt: number) => Math.round(pt * 2);
/** pt -> twentieths of a point (docx spacing/dxa unit). */
const pt2dxa = (pt: number) => Math.round(pt * 20);
/** unitless line-height multiplier -> docx "line" units (240 = single spacing). */
const lh2line = (lh: number) => Math.round(lh * 240);

export async function buildResumeDocx(resume: Resume, level: number): Promise<Buffer> {
  const preset = getPreset(level);
  const fontSizeHp = pt2hp(preset.fontSize);
  const nameSizeHp = pt2hp(preset.fontSize * 1.7);
  const headingSizeHp = pt2hp(preset.fontSize * 1.02);
  const metaSizeHp = pt2hp(preset.fontSize * 0.92);
  const sectionGapDxa = pt2dxa(preset.sectionGap);
  const lineUnits = lh2line(preset.lineHeight);
  const font = "Helvetica";

  const baseRunProps = { font, size: fontSizeHp };
  const baseParaSpacing = { line: lineUnits, lineRule: "auto" as const };

  function textParagraph(text: string, opts?: { spacingBefore?: number; bold?: boolean }) {
    return new Paragraph({
      spacing: { ...baseParaSpacing, before: opts?.spacingBefore ?? 0 },
      children: [new TextRun({ ...baseRunProps, text, bold: opts?.bold })],
    });
  }

  function sectionHeading(title: string) {
    return new Paragraph({
      spacing: { ...baseParaSpacing, before: sectionGapDxa, after: pt2dxa(3) },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 4, space: 2, color: "111111" },
      },
      children: [
        new TextRun({
          font,
          size: headingSizeHp,
          bold: true,
          text: title.toUpperCase(),
          characterSpacing: 20,
        }),
      ],
    });
  }

  function bulletParagraph(text: string) {
    return new Paragraph({
      spacing: { ...baseParaSpacing, before: pt2dxa(1.5) },
      indent: { left: convertInchesToTwip(0.18) },
      bullet: { level: 0 },
      children: [new TextRun({ ...baseRunProps, text })],
    });
  }

  function sortedBullets(bullets: Bullet[]) {
    return [...bullets].sort((a, b) => a.order - b.order);
  }

  function buildHeader(): Paragraph[] {
    const { contact } = resume;
    const parts: string[] = [];
    if (contact.email) parts.push(contact.email);
    if (contact.phone) parts.push(contact.phone);
    if (contact.location) parts.push(contact.location);

    const contactRuns: (TextRun | ExternalHyperlink)[] = [];
    if (parts.length > 0) {
      contactRuns.push(new TextRun({ font, size: metaSizeHp, text: parts.join("  ·  ") }));
    }
    contact.links.forEach((link, index) => {
      if (parts.length > 0 || index > 0) {
        contactRuns.push(new TextRun({ font, size: metaSizeHp, text: "  ·  " }));
      }
      contactRuns.push(
        new ExternalHyperlink({
          link: link.url,
          children: [
            new TextRun({ font, size: metaSizeHp, text: link.label, style: "Hyperlink" }),
          ],
        })
      );
    });

    return [
      new Paragraph({
        spacing: { ...baseParaSpacing, after: pt2dxa(2) },
        children: [new TextRun({ font, size: nameSizeHp, bold: true, text: contact.fullName })],
      }),
      new Paragraph({
        spacing: { ...baseParaSpacing, after: 0 },
        children: contactRuns,
      }),
    ];
  }

  function buildSummary(): Paragraph[] {
    if (!resume.summary.text.trim()) return [];
    return [sectionHeading("Summary"), textParagraph(resume.summary.text)];
  }

  function buildExperience(): Paragraph[] {
    if (resume.experience.length === 0) return [];
    const sorted = [...resume.experience].sort((a, b) => a.order - b.order);
    const paragraphs: Paragraph[] = [sectionHeading("Experience")];
    sorted.forEach((exp: Experience, index: number) => {
      const meta = dateRange(exp.startDate, exp.endDate, exp.current);
      paragraphs.push(
        new Paragraph({
          spacing: { ...baseParaSpacing, before: index === 0 ? 0 : pt2dxa(preset.sectionGap * 0.45) },
          tabStops: [{ type: "right", position: convertInchesToTwip(6.4) }],
          children: [
            new TextRun({ font, size: fontSizeHp, bold: true, text: `${exp.role} — ${exp.company}` }),
            new TextRun({ font, size: metaSizeHp, text: meta ? `\t${meta}` : "" }),
          ],
        })
      );
      if (exp.location) {
        paragraphs.push(textParagraph(exp.location));
      }
      sortedBullets(exp.bullets).forEach((b) => paragraphs.push(bulletParagraph(b.text)));
    });
    return paragraphs;
  }

  function buildProjects(): Paragraph[] {
    if (resume.projects.length === 0) return [];
    const sorted = [...resume.projects].sort((a, b) => a.order - b.order);
    const paragraphs: Paragraph[] = [sectionHeading("Projects")];
    sorted.forEach((project: Project, index: number) => {
      const title =
        project.name + (project.techStack.length > 0 ? ` — ${project.techStack.join(", ")}` : "");
      paragraphs.push(
        new Paragraph({
          spacing: { ...baseParaSpacing, before: index === 0 ? 0 : pt2dxa(preset.sectionGap * 0.45) },
          children: [new TextRun({ font, size: fontSizeHp, bold: true, text: title })],
        })
      );
      if (project.description) paragraphs.push(textParagraph(project.description));
      sortedBullets(project.bullets).forEach((b) => paragraphs.push(bulletParagraph(b.text)));
    });
    return paragraphs;
  }

  function buildSkills(): Paragraph[] {
    if (resume.skills.length === 0) return [];
    const sorted = [...resume.skills].sort((a, b) => a.order - b.order);
    const paragraphs: Paragraph[] = [sectionHeading("Skills")];
    sorted.forEach((group: SkillGroup, index: number) => {
      paragraphs.push(
        new Paragraph({
          spacing: { ...baseParaSpacing, before: index === 0 ? 0 : pt2dxa(1.5) },
          children: [
            new TextRun({ font, size: fontSizeHp, bold: true, text: `${group.label}: ` }),
            new TextRun({ font, size: fontSizeHp, text: group.items.join(", ") }),
          ],
        })
      );
    });
    return paragraphs;
  }

  function buildEducation(): Paragraph[] {
    if (resume.education.length === 0) return [];
    const sorted = [...resume.education].sort((a, b) => a.order - b.order);
    const paragraphs: Paragraph[] = [sectionHeading("Education")];
    sorted.forEach((edu: Education, index: number) => {
      const meta = dateRange(edu.startDate, edu.endDate, false);
      const title = edu.degree + (edu.field ? `, ${edu.field}` : "");
      paragraphs.push(
        new Paragraph({
          spacing: { ...baseParaSpacing, before: index === 0 ? 0 : pt2dxa(preset.sectionGap * 0.45) },
          tabStops: [{ type: "right", position: convertInchesToTwip(6.4) }],
          children: [
            new TextRun({ font, size: fontSizeHp, bold: true, text: title }),
            new TextRun({ font, size: metaSizeHp, text: meta ? `\t${meta}` : "" }),
          ],
        })
      );
      const subtitle = edu.institution + (edu.gpa ? `  ·  GPA: ${edu.gpa}` : "");
      paragraphs.push(textParagraph(subtitle));
      edu.highlights.forEach((h) => paragraphs.push(bulletParagraph(h)));
    });
    return paragraphs;
  }

  function buildCertifications(): Paragraph[] {
    if (resume.certifications.length === 0) return [];
    const sorted = [...resume.certifications].sort((a, b) => a.order - b.order);
    const paragraphs: Paragraph[] = [sectionHeading("Certifications")];
    sorted.forEach((cert: Certification, index: number) => {
      const title = cert.name + (cert.issuer ? ` — ${cert.issuer}` : "");
      paragraphs.push(
        new Paragraph({
          spacing: { ...baseParaSpacing, before: index === 0 ? 0 : pt2dxa(preset.sectionGap * 0.45) },
          tabStops: [{ type: "right", position: convertInchesToTwip(6.4) }],
          children: [
            new TextRun({ font, size: fontSizeHp, bold: true, text: title }),
            new TextRun({ font, size: metaSizeHp, text: cert.date ? `\t${formatDate(cert.date)}` : "" }),
          ],
        })
      );
    });
    return paragraphs;
  }

  const sectionBuilders: Record<SectionName, () => Paragraph[]> = {
    summary: buildSummary,
    experience: buildExperience,
    projects: buildProjects,
    skills: buildSkills,
    education: buildEducation,
    certifications: buildCertifications,
  };

  const order =
    resume.meta.sectionOrder.length > 0
      ? resume.meta.sectionOrder
      : (["summary", "experience", "projects", "skills", "education", "certifications"] as SectionName[]);

  const children: Paragraph[] = [...buildHeader()];
  for (const sectionName of order) {
    const builder = sectionBuilders[sectionName];
    if (!builder) continue;
    children.push(...builder());
  }

  const doc = new Document({
    numbering: {
      config: [
        {
          reference: "bullet-list",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: convertInchesToTwip(0.25), hanging: convertInchesToTwip(0.15) } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: pt2dxa(preset.margin),
              bottom: pt2dxa(preset.margin),
              left: pt2dxa(preset.margin),
              right: pt2dxa(preset.margin),
            },
          },
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return buffer as Buffer;
}
