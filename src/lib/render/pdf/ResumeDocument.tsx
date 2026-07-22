import type { ReactElement } from "react";
import { Document, Page, View, Text, StyleSheet, Link } from "@react-pdf/renderer";
import type {
  Resume,
  SectionName,
  Experience,
  Project,
  Education,
  SkillGroup,
  Certification,
} from "@/lib/resume-schema/schema";
import { getPreset } from "./theme";

/**
 * ATS-safe, single-column resume/CV document.
 *
 * Design constraints (do not violate — these are what keep the PDF
 * machine-parseable by ATS text extractors):
 *  - No tables, no multi-column layout, no images/graphics.
 *  - Only standard, built-in PDF fonts (Helvetica family — no registration
 *    needed, avoids font-embedding issues in serverless/node environments).
 *  - Plain text flow: headings, then paragraphs/lines, top to bottom.
 *
 * Section order follows `resume.meta.sectionOrder`. Empty sections are
 * omitted entirely (no dangling headings).
 */

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Formats a "YYYY-MM" date string as "Mon YYYY". Falls back to the raw string. */
function formatDate(value?: string | null): string {
  if (!value) return "";
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  const year = match[1];
  const monthIndex = Number(match[2]) - 1;
  const month = MONTHS[monthIndex];
  return month ? `${month} ${year}` : value;
}

function dateRange(start?: string | null, end?: string | null, current?: boolean): string {
  const startStr = formatDate(start);
  const endStr = current ? "Present" : end ? formatDate(end) : end === null ? "Present" : "";
  if (!startStr && !endStr) return "";
  if (!endStr) return startStr;
  return `${startStr} - ${endStr}`;
}

function buildStyles(level: number) {
  const preset = getPreset(level);
  const { fontSize, lineHeight, sectionGap, margin } = preset;

  return StyleSheet.create({
    page: {
      paddingTop: margin,
      paddingBottom: margin,
      paddingHorizontal: margin,
      fontFamily: "Helvetica",
      fontSize,
      lineHeight,
      color: "#111111",
    },
    header: {
      marginBottom: sectionGap * 0.75,
    },
    name: {
      fontFamily: "Helvetica-Bold",
      fontSize: fontSize * 1.7,
      marginBottom: 2,
    },
    contactLine: {
      fontSize: fontSize * 0.92,
      color: "#333333",
    },
    section: {
      marginTop: sectionGap,
    },
    sectionHeading: {
      fontFamily: "Helvetica-Bold",
      fontSize: fontSize * 1.02,
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 3,
      borderBottomWidth: 0.75,
      borderBottomColor: "#111111",
      borderBottomStyle: "solid",
      paddingBottom: 2,
    },
    entry: {
      marginTop: sectionGap * 0.45,
    },
    entryFirst: {
      marginTop: 0,
    },
    entryHeaderRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    entryTitleGroup: {
      flexDirection: "column",
      flexGrow: 1,
      paddingRight: 8,
    },
    entryTitle: {
      fontFamily: "Helvetica-Bold",
      fontSize,
    },
    entrySubtitle: {
      fontSize,
      color: "#222222",
    },
    entryMeta: {
      fontSize: fontSize * 0.92,
      color: "#444444",
      textAlign: "right",
    },
    bulletRow: {
      flexDirection: "row",
      marginTop: 1.5,
      paddingLeft: 10,
    },
    bulletGlyph: {
      width: 10,
      fontSize,
    },
    bulletText: {
      flex: 1,
      fontSize,
    },
    paragraph: {
      fontSize,
    },
    skillRow: {
      flexDirection: "row",
      marginTop: 1.5,
    },
    skillLabel: {
      fontFamily: "Helvetica-Bold",
      fontSize,
      width: 110,
    },
    skillItems: {
      flex: 1,
      fontSize,
    },
    link: {
      color: "#111111",
      textDecoration: "none",
    },
  });
}

type Styles = ReturnType<typeof buildStyles>;

function ContactHeader({ resume, styles }: { resume: Resume; styles: Styles }) {
  const { contact } = resume;
  const parts: string[] = [];
  if (contact.email) parts.push(contact.email);
  if (contact.phone) parts.push(contact.phone);
  if (contact.location) parts.push(contact.location);

  return (
    <View style={styles.header}>
      <Text style={styles.name}>{contact.fullName}</Text>
      <Text style={styles.contactLine}>
        {parts.join("  ·  ")}
        {contact.links.length > 0 && parts.length > 0 ? "  ·  " : ""}
        {contact.links.map((link, index) => (
          <Text key={`${link.url}-${index}`}>
            {index > 0 ? "  ·  " : ""}
            <Link src={link.url} style={styles.link}>
              {link.label}
            </Link>
          </Text>
        ))}
      </Text>
    </View>
  );
}

function SectionHeading({ children, styles }: { children: string; styles: Styles }) {
  return <Text style={styles.sectionHeading}>{children}</Text>;
}

function SummarySection({ resume, styles }: { resume: Resume; styles: Styles }) {
  if (!resume.summary.text.trim()) return null;
  return (
    <View style={styles.section}>
      <SectionHeading styles={styles}>Summary</SectionHeading>
      <Text style={styles.paragraph}>{resume.summary.text}</Text>
    </View>
  );
}

function Bullets({ bullets, styles }: { bullets: Experience["bullets"]; styles: Styles }) {
  if (bullets.length === 0) return null;
  const sorted = [...bullets].sort((a, b) => a.order - b.order);
  return (
    <>
      {sorted.map((bullet) => (
        <View key={bullet.id} style={styles.bulletRow}>
          <Text style={styles.bulletGlyph}>{"•"}</Text>
          <Text style={styles.bulletText}>{bullet.text}</Text>
        </View>
      ))}
    </>
  );
}

function ExperienceSection({ resume, styles }: { resume: Resume; styles: Styles }) {
  if (resume.experience.length === 0) return null;
  const sorted = [...resume.experience].sort((a, b) => a.order - b.order);
  return (
    <View style={styles.section}>
      <SectionHeading styles={styles}>Experience</SectionHeading>
      {sorted.map((exp: Experience, index: number) => (
        <View key={exp.id} style={index === 0 ? styles.entryFirst : styles.entry} wrap={false}>
          <View style={styles.entryHeaderRow}>
            <View style={styles.entryTitleGroup}>
              <Text style={styles.entryTitle}>
                {exp.role} {"—"} {exp.company}
              </Text>
              {exp.location ? <Text style={styles.entrySubtitle}>{exp.location}</Text> : null}
            </View>
            <Text style={styles.entryMeta}>{dateRange(exp.startDate, exp.endDate, exp.current)}</Text>
          </View>
          <Bullets bullets={exp.bullets} styles={styles} />
        </View>
      ))}
    </View>
  );
}

function ProjectsSection({ resume, styles }: { resume: Resume; styles: Styles }) {
  if (resume.projects.length === 0) return null;
  const sorted = [...resume.projects].sort((a, b) => a.order - b.order);
  return (
    <View style={styles.section}>
      <SectionHeading styles={styles}>Projects</SectionHeading>
      {sorted.map((project: Project, index: number) => (
        <View key={project.id} style={index === 0 ? styles.entryFirst : styles.entry} wrap={false}>
          <View style={styles.entryHeaderRow}>
            <View style={styles.entryTitleGroup}>
              <Text style={styles.entryTitle}>
                {project.name}
                {project.techStack.length > 0 ? ` — ${project.techStack.join(", ")}` : ""}
              </Text>
            </View>
          </View>
          {project.description ? <Text style={styles.entrySubtitle}>{project.description}</Text> : null}
          <Bullets bullets={project.bullets} styles={styles} />
        </View>
      ))}
    </View>
  );
}

function SkillsSection({ resume, styles }: { resume: Resume; styles: Styles }) {
  if (resume.skills.length === 0) return null;
  const sorted = [...resume.skills].sort((a, b) => a.order - b.order);
  return (
    <View style={styles.section}>
      <SectionHeading styles={styles}>Skills</SectionHeading>
      {sorted.map((group: SkillGroup) => (
        <View key={group.id} style={styles.skillRow}>
          <Text style={styles.skillLabel}>{group.label}:</Text>
          <Text style={styles.skillItems}>{group.items.join(", ")}</Text>
        </View>
      ))}
    </View>
  );
}

function EducationSection({ resume, styles }: { resume: Resume; styles: Styles }) {
  if (resume.education.length === 0) return null;
  const sorted = [...resume.education].sort((a, b) => a.order - b.order);
  return (
    <View style={styles.section}>
      <SectionHeading styles={styles}>Education</SectionHeading>
      {sorted.map((edu: Education, index: number) => (
        <View key={edu.id} style={index === 0 ? styles.entryFirst : styles.entry} wrap={false}>
          <View style={styles.entryHeaderRow}>
            <View style={styles.entryTitleGroup}>
              <Text style={styles.entryTitle}>
                {edu.degree}
                {edu.field ? `, ${edu.field}` : ""}
              </Text>
              <Text style={styles.entrySubtitle}>
                {edu.institution}
                {edu.gpa ? `  ·  GPA: ${edu.gpa}` : ""}
              </Text>
            </View>
            <Text style={styles.entryMeta}>{dateRange(edu.startDate, edu.endDate, false)}</Text>
          </View>
          {edu.highlights.map((highlight, hIndex) => (
            <View key={`${edu.id}-h-${hIndex}`} style={styles.bulletRow}>
              <Text style={styles.bulletGlyph}>{"•"}</Text>
              <Text style={styles.bulletText}>{highlight}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function CertificationsSection({ resume, styles }: { resume: Resume; styles: Styles }) {
  if (resume.certifications.length === 0) return null;
  const sorted = [...resume.certifications].sort((a, b) => a.order - b.order);
  return (
    <View style={styles.section}>
      <SectionHeading styles={styles}>Certifications</SectionHeading>
      {sorted.map((cert: Certification, index: number) => (
        <View key={cert.id} style={index === 0 ? styles.entryFirst : styles.entry} wrap={false}>
          <View style={styles.entryHeaderRow}>
            <View style={styles.entryTitleGroup}>
              <Text style={styles.entryTitle}>
                {cert.name}
                {cert.issuer ? ` — ${cert.issuer}` : ""}
              </Text>
            </View>
            {cert.date ? <Text style={styles.entryMeta}>{formatDate(cert.date)}</Text> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const SECTION_COMPONENTS: Record<
  SectionName,
  (props: { resume: Resume; styles: Styles }) => ReactElement | null
> = {
  summary: SummarySection,
  experience: ExperienceSection,
  projects: ProjectsSection,
  skills: SkillsSection,
  education: EducationSection,
  certifications: CertificationsSection,
};

export function ResumeDocument({ resume, level }: { resume: Resume; level: number }) {
  const styles = buildStyles(level);
  const order = resume.meta.sectionOrder.length > 0
    ? resume.meta.sectionOrder
    : (["summary", "experience", "projects", "skills", "education", "certifications"] as SectionName[]);

  return (
    <Document>
      <Page size="A4" style={styles.page} wrap>
        <ContactHeader resume={resume} styles={styles} />
        {order.map((sectionName) => {
          const SectionComponent = SECTION_COMPONENTS[sectionName];
          if (!SectionComponent) return null;
          return <SectionComponent key={sectionName} resume={resume} styles={styles} />;
        })}
      </Page>
    </Document>
  );
}

export default ResumeDocument;
