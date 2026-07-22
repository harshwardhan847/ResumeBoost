import {
  FileCheck2,
  Gauge,
  IdCard,
  Mail,
  PencilLine,
  ShieldCheck,
  Target,
  type LucideIcon,
} from "lucide-react";

/**
 * The single source of truth for the app's marketable features. Powers the
 * per-feature SEO pages (`/features/[slug]`), the landing-page feature grid,
 * footer interlinks, and the dashboard deep-links — so a user who arrives via
 * a feature page lands on the matching dashboard tab once signed in.
 */
export interface FeatureFaq {
  q: string;
  a: string;
}

export interface Feature {
  slug: string;
  /** Short label for nav / cards. */
  name: string;
  icon: LucideIcon;
  /** <title> for the feature's SEO page. */
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  /** On-page H1 + supporting line. */
  h1: string;
  tagline: string;
  /** Whether this feature is part of the free analysis or the paid generation. */
  kind: "analyze" | "generate";
  /** Dashboard route this feature maps to (signed-in deep-link target). */
  dashboardPath: string;
  /** Public CTA target (anonymous flow). */
  ctaHref: string;
  ctaLabel: string;
  benefits: { title: string; description: string }[];
  steps: string[];
  faqs: FeatureFaq[];
}

export const FEATURES: Feature[] = [
  {
    slug: "resume-analysis",
    name: "Resume Analysis",
    icon: Gauge,
    metaTitle: "Free AI Resume Analysis & Score Checker",
    metaDescription:
      "Upload your resume and get a free AI analysis in seconds: interview-readiness score, ATS compatibility, keyword match, grammar, and readability — each with a written reason.",
    keywords: [
      "resume analysis",
      "free resume checker",
      "resume score",
      "AI resume review",
      "resume feedback",
    ],
    h1: "Free AI resume analysis that tells you the truth",
    tagline:
      "Upload a PDF or DOCX and get an honest, section-by-section breakdown of what's holding your resume back — free with your account.",
    kind: "analyze",
    dashboardPath: "/dashboard/analyze",
    ctaHref: "/analyze/upload",
    ctaLabel: "Analyze my resume free",
    benefits: [
      {
        title: "Interview-readiness score",
        description:
          "One clear 0–100 score for how likely your resume is to land an interview for a competitive role.",
      },
      {
        title: "Six scored dimensions",
        description:
          "ATS compatibility, keyword match, formatting, grammar, and readability — each explained in plain English.",
      },
      {
        title: "Section-by-section notes",
        description:
          "Specific, actionable notes on your summary, experience, projects, skills, education, and certifications.",
      },
    ],
    steps: [
      "Upload your existing resume (PDF or DOCX).",
      "Our AI parses and scores it against real hiring and ATS criteria.",
      "Read your report and fix the highest-impact issues first.",
    ],
    faqs: [
      {
        q: "Is the resume analysis really free?",
        a: "Yes. Create a free account and you get a full analysis for free — up to three resumes a day.",
      },
      {
        q: "What file formats can I upload?",
        a: "PDF and DOCX files up to 8 MB.",
      },
      {
        q: "Does the analysis check ATS compatibility?",
        a: "Yes. One of the scored dimensions is how well your resume would parse and rank in a typical Applicant Tracking System.",
      },
    ],
  },
  {
    slug: "ats-resume-checker",
    name: "ATS Checker",
    icon: FileCheck2,
    metaTitle: "Free ATS Resume Checker — Is Your Resume ATS-Friendly?",
    metaDescription:
      "Check if your resume is ATS-friendly for free. See how an Applicant Tracking System parses your resume, your ATS score, and exactly what to fix so you get past the bots.",
    keywords: [
      "ATS resume checker",
      "ATS score checker",
      "ATS friendly resume",
      "applicant tracking system",
      "resume ATS test",
    ],
    h1: "Free ATS resume checker",
    tagline:
      "See exactly how an Applicant Tracking System reads your resume — and fix the formatting and keyword gaps that get resumes auto-rejected.",
    kind: "analyze",
    dashboardPath: "/dashboard/analyze",
    ctaHref: "/analyze/upload",
    ctaLabel: "Check my ATS score",
    benefits: [
      {
        title: "Your ATS score",
        description:
          "A clear score for how cleanly your resume parses in a typical ATS, with the specific issues that lower it.",
      },
      {
        title: "Keyword-match analysis",
        description:
          "See whether your resume carries the role-relevant keywords recruiters and filters search for.",
      },
      {
        title: "Formatting that survives parsing",
        description:
          "Catch tables, columns, and structure that ATS software mangles before a human ever sees it.",
      },
    ],
    steps: [
      "Upload your resume — optionally paste the job description to score against it.",
      "We simulate how an ATS parses and ranks your resume.",
      "Fix the flagged issues and re-check for free.",
    ],
    faqs: [
      {
        q: "What is an ATS?",
        a: "An Applicant Tracking System is software employers use to parse, filter, and rank resumes before a recruiter reviews them. A resume that parses poorly can be rejected automatically.",
      },
      {
        q: "How do I make my resume ATS-friendly?",
        a: "Use a clean single-column layout, standard section headings, real text (not images), and the keywords from the job description. ResumeBoost flags exactly where you fall short.",
      },
    ],
  },
  {
    slug: "job-description-tailoring",
    name: "Job Tailoring",
    icon: Target,
    metaTitle: "Tailor Your Resume to a Job Description with AI",
    metaDescription:
      "Paste a job description and get your resume scored and optimized specifically for that role. AI tailors wording and emphasis to the job — without inventing anything.",
    keywords: [
      "tailor resume to job description",
      "job description resume",
      "resume keyword optimization",
      "targeted resume",
      "resume for specific job",
    ],
    h1: "Tailor your resume to any job description",
    tagline:
      "Paste the job description and we score your resume against that exact role — then tailor the optimized version to match what the employer is looking for.",
    kind: "analyze",
    dashboardPath: "/dashboard/analyze",
    ctaHref: "/analyze/upload",
    ctaLabel: "Tailor my resume",
    benefits: [
      {
        title: "Scored against the real role",
        description:
          "Your interview, keyword, and ATS scores reflect fit to the specific job — not a generic average.",
      },
      {
        title: "Emphasis, not fabrication",
        description:
          "We re-weight and rephrase what's already true on your resume toward the role — never invent experience.",
      },
      {
        title: "Gap-closing suggestions",
        description:
          "See which of the job's requirements your resume under-sells, and how to fix each one.",
      },
    ],
    steps: [
      "Upload your resume and paste the target job description.",
      "Get an analysis scored specifically against that role.",
      "Optimize to generate a resume tailored to the job.",
    ],
    faqs: [
      {
        q: "Do I need a job description to use ResumeBoost?",
        a: "No — it's optional. But adding one makes your score and your optimized resume far more relevant to the role you actually want.",
      },
      {
        q: "Will it add skills I don't have to match the job?",
        a: "Never. Optimization only rewords and reorders your real content. It can't invent an employer, skill, or achievement.",
      },
    ],
  },
  {
    slug: "resume-optimization",
    name: "Resume Optimization",
    icon: ShieldCheck,
    metaTitle: "AI Resume Optimizer — ATS-Safe Rewrite (PDF + DOCX)",
    metaDescription:
      "Turn your analysis into an optimized, ATS-safe resume. Stronger wording, tighter bullets, and smarter section order — downloadable as PDF and DOCX, fit to one page.",
    keywords: [
      "AI resume optimizer",
      "resume optimization",
      "ATS resume",
      "resume rewrite",
      "optimize resume",
    ],
    h1: "AI resume optimization that never fabricates",
    tagline:
      "Turn your free analysis into a polished, ATS-safe resume — better wording, stronger action verbs, and one-page fit — as downloadable PDF and DOCX.",
    kind: "generate",
    dashboardPath: "/dashboard/generate",
    ctaHref: "/analyze/upload",
    ctaLabel: "Analyze, then optimize",
    benefits: [
      {
        title: "Rewritten, not reinvented",
        description:
          "Every bullet is rephrased for impact using only your real content — no invented employers, dates, or metrics.",
      },
      {
        title: "One-page, ATS-safe render",
        description:
          "Automatically fit to one clean page that Applicant Tracking Systems parse correctly.",
      },
      {
        title: "PDF and DOCX",
        description:
          "Download both formats instantly — edit the DOCX further if you like.",
      },
    ],
    steps: [
      "Run a free analysis of your current resume.",
      "Pay once and answer a few quick questions to fill gaps.",
      "Download your optimized resume as PDF and DOCX.",
    ],
    faqs: [
      {
        q: "Can the optimizer invent achievements to make me look better?",
        a: "No. It only rewords and reorders content you already have. A structural guardrail makes fabricating an employer, skill, date, or number impossible.",
      },
      {
        q: "What do I get?",
        a: "An optimized resume fit to one page, downloadable as both PDF and DOCX. Higher tiers add a cover letter and LinkedIn content.",
      },
    ],
  },
  {
    slug: "cover-letter-generator",
    name: "Cover Letter",
    icon: Mail,
    metaTitle: "AI Cover Letter Generator from Your Resume",
    metaDescription:
      "Generate a tailored cover letter built from your resume, target role, and job description — in your voice, not a template. Included with the Resume + Cover Letter plan.",
    keywords: [
      "cover letter generator",
      "AI cover letter",
      "cover letter from resume",
      "job application cover letter",
      "personalized cover letter",
    ],
    h1: "AI cover letter generator",
    tagline:
      "A personalized cover letter built from your resume and the job you're targeting — specific, in your voice, and ready to send.",
    kind: "generate",
    dashboardPath: "/dashboard/generate",
    ctaHref: "/analyze/upload",
    ctaLabel: "Get started free",
    benefits: [
      {
        title: "Built from your real resume",
        description:
          "The letter draws on your actual experience and the target role — not a generic fill-in-the-blanks template.",
      },
      {
        title: "Tailored to the job",
        description:
          "Add a job description and the letter speaks directly to what that employer is looking for.",
      },
      {
        title: "Ready to send",
        description:
          "Delivered alongside your optimized resume the moment generation finishes.",
      },
    ],
    steps: [
      "Analyze your resume for free.",
      "Choose the Resume + Cover Letter plan and pay once.",
      "Get your optimized resume and a tailored cover letter together.",
    ],
    faqs: [
      {
        q: "Is the cover letter included for free?",
        a: "The cover letter is part of the Resume + Cover Letter plan and the Career Pack — not the free analysis.",
      },
      {
        q: "Can I edit the cover letter?",
        a: "Yes. You get the full text to copy, tweak, and use however you like.",
      },
    ],
  },
  {
    slug: "linkedin-optimization",
    name: "LinkedIn Optimization",
    icon: IdCard,
    metaTitle: "LinkedIn Profile Optimizer — Headline, About & Skills",
    metaDescription:
      "Optimize your LinkedIn profile from your resume: a rewritten headline, About section, skills, and summary generated from your real experience. Part of the Career Pack.",
    keywords: [
      "LinkedIn profile optimizer",
      "LinkedIn headline generator",
      "LinkedIn about section",
      "optimize LinkedIn",
      "LinkedIn summary",
    ],
    h1: "LinkedIn profile optimization",
    tagline:
      "A rewritten headline, About section, skills list, and summary — generated straight from your optimized resume so your profile matches your applications.",
    kind: "generate",
    dashboardPath: "/dashboard/generate",
    ctaHref: "/analyze/upload",
    ctaLabel: "Get started free",
    benefits: [
      {
        title: "A headline that gets clicks",
        description:
          "A sharp, keyword-aware headline generated from your real experience and target role.",
      },
      {
        title: "A complete About rewrite",
        description:
          "An About section and professional summary that read like you — consistent with your resume.",
      },
      {
        title: "Optimized skills",
        description:
          "A focused skills list drawn from what you actually have, ordered for relevance.",
      },
    ],
    steps: [
      "Analyze your resume for free.",
      "Choose the Career Pack and pay once.",
      "Get your resume, cover letter, and full LinkedIn refresh.",
    ],
    faqs: [
      {
        q: "How is the LinkedIn content generated?",
        a: "From your optimized resume — so your profile and your applications tell one consistent story. It's included in the Career Pack.",
      },
      {
        q: "Does it post to LinkedIn for me?",
        a: "No. You get the copy to paste into your profile yourself.",
      },
    ],
  },
  {
    slug: "resume-builder",
    name: "Resume Builder",
    icon: PencilLine,
    metaTitle: "Free Resume Builder — Create an ATS Resume from Scratch",
    metaDescription:
      "No resume yet? Build one from scratch: fill in your details step by step, get a free AI score, then generate an optimized, one-page ATS-safe PDF and DOCX for ₹20.",
    keywords: [
      "resume builder",
      "create resume from scratch",
      "online resume maker",
      "ATS resume builder",
      "build a resume",
    ],
    h1: "Build a resume from scratch",
    tagline:
      "No resume to upload? Fill in your details step by step, get a free score, then generate an optimized one-page resume for ₹20.",
    kind: "generate",
    dashboardPath: "/dashboard/build",
    ctaHref: "/dashboard/build",
    ctaLabel: "Start building",
    benefits: [
      {
        title: "Guided, step by step",
        description:
          "A short series of questions — contact, experience, projects, skills — turns your details into a structured resume.",
      },
      {
        title: "Free score before you pay",
        description:
          "We analyze what you build for free, so you see your interview and ATS scores before deciding to generate.",
      },
      {
        title: "One-page, ATS-safe output",
        description:
          "Pay ₹20 to generate an optimized, one-page resume that Applicant Tracking Systems parse cleanly — as PDF and DOCX.",
      },
    ],
    steps: [
      "Fill in your details step by step in the builder.",
      "Get a free AI score and see what to improve.",
      "Pay ₹20 to generate your optimized resume as PDF and DOCX.",
    ],
    faqs: [
      {
        q: "Do I need an existing resume?",
        a: "No — that's the point. The builder walks you through everything from scratch and turns it into a scored, ATS-ready resume.",
      },
      {
        q: "How much does it cost?",
        a: "Building and scoring are free. Generating the optimized, downloadable resume is ₹20 for your first one (standard pricing after that).",
      },
    ],
  },
];

export function getFeature(slug: string): Feature | undefined {
  return FEATURES.find((f) => f.slug === slug);
}
