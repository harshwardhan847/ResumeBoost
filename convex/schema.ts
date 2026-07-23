import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkUserId: v.string(),
    email: v.string(),
    mergedAnonIds: v.array(v.string()),
    createdAt: v.number(),
  }).index("by_clerkUserId", ["clerkUserId"]),

  // Enforces the 3-analyses/day free-tier cap. `key` is the anonId before
  // sign-in and the Clerk userId after, so quota follows whichever identity
  // currently owns the history (see users.mergeAnonymousHistory).
  dailyUsage: defineTable({
    key: v.string(),
    date: v.string(), // "YYYY-MM-DD", IST (pricing is INR-denominated)
    count: v.number(),
  }).index("by_key_and_date", ["key", "date"]),

  // Paid analysis credits (bought via the "extra_analysis" order tier). These
  // bypass the daily free cap and are consumed one per analysis once the free
  // allowance is spent. Keyed by Clerk userId — buying requires sign-in.
  analysisCredits: defineTable({
    userId: v.string(),
    remaining: v.number(),
    updatedAt: v.number(),
  }).index("by_userId", ["userId"]),

  uploads: defineTable({
    anonId: v.optional(v.string()),
    userId: v.optional(v.string()),
    storageId: v.id("_storage"),
    fileName: v.string(),
    fileType: v.union(v.literal("pdf"), v.literal("docx")),
    sizeBytes: v.number(),
    uploadedAt: v.number(),
  })
    .index("by_anonId", ["anonId"])
    .index("by_userId", ["userId"]),

  // `resumeJson` is validated with ResumeSchema.parse() (src/lib/resume-schema)
  // before every write — Convex only enforces that it's present, not its shape.
  parsedResumes: defineTable({
    uploadId: v.optional(v.id("uploads")),
    anonId: v.optional(v.string()),
    userId: v.optional(v.string()),
    resumeJson: v.any(),
    source: v.union(
      v.literal("upload"),
      v.literal("manual"),
      v.literal("ai_optimized")
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_anonId", ["anonId"])
    .index("by_userId", ["userId"])
    .index("by_uploadId", ["uploadId"]),

  analyses: defineTable({
    // Optional: a pending analysis is created immediately (so the UI can show
    // a processing state) and the parsed resume is attached once parsing
    // finishes in the background pipeline (see actions/analyze.ts).
    parsedResumeId: v.optional(v.id("parsedResumes")),
    anonId: v.optional(v.string()),
    userId: v.optional(v.string()),
    // Optional job-targeting context captured at upload. When present, scoring
    // is done against this role/JD and the paid generation tailors to it.
    targetRole: v.optional(v.string()),
    jobDescription: v.optional(v.string()),
    // AI-generated questions about gaps in the resume (missing metrics, dates,
    // skills). The user's answers are folded into the resume as real,
    // user-provided content before the paid optimization runs.
    followups: v.optional(
      v.array(
        v.object({
          id: v.string(),
          question: v.string(),
          section: v.string(),
          experienceId: v.optional(v.string()),
        })
      )
    ),
    followupAnswers: v.optional(
      v.array(v.object({ id: v.string(), answer: v.string() }))
    ),
    scores: v.optional(
      v.object({
        interview: v.number(),
        ats: v.number(),
        keywordMatch: v.number(),
        formatting: v.number(),
        grammar: v.number(),
        readability: v.number(),
      })
    ),
    sectionBreakdown: v.optional(v.any()),
    suggestions: v.optional(
      v.array(
        v.object({
          id: v.string(),
          category: v.string(),
          severity: v.union(
            v.literal("low"),
            v.literal("medium"),
            v.literal("high")
          ),
          message: v.string(),
          relatedSection: v.optional(v.string()),
        })
      )
    ),
    aiProviderMeta: v.optional(
      v.object({ provider: v.string(), model: v.string(), promptVersion: v.string() })
    ),
    status: v.union(
      v.literal("pending"),
      v.literal("complete"),
      v.literal("error")
    ),
    error: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_parsedResumeId", ["parsedResumeId"])
    .index("by_anonId", ["anonId"])
    .index("by_userId", ["userId"]),

  orders: defineTable({
    userId: v.string(), // checkout is auth-gated — always present
    // Present for optimization orders; absent for an "extra_analysis" credit
    // purchase (there's no resume to optimize — you're buying the ability to
    // run another analysis).
    parsedResumeId: v.optional(v.id("parsedResumes")),
    analysisId: v.optional(v.id("analyses")),
    tier: v.union(
      v.literal("intro"),
      v.literal("resume"),
      v.literal("resume_cover"),
      v.literal("career_pack"),
      v.literal("extra_analysis")
    ),
    amount: v.number(), // paise, server-computed from lib/razorpay/pricing.ts
    razorpayOrderId: v.string(),
    razorpayPaymentId: v.optional(v.string()),
    razorpaySignature: v.optional(v.string()),
    status: v.union(
      v.literal("created"),
      v.literal("paid"),
      v.literal("failed"),
      v.literal("refunded")
    ),
    createdAt: v.number(),
    paidAt: v.optional(v.number()),
    // Set when generation is kicked off (after payment + follow-up answers).
    // Generation no longer runs automatically on payment — the user answers
    // the AI questions first, then triggers it. Doubles as an idempotency guard.
    generationStartedAt: v.optional(v.number()),
  })
    .index("by_userId", ["userId"])
    .index("by_razorpayOrderId", ["razorpayOrderId"]),

  optimizedResumes: defineTable({
    orderId: v.id("orders"),
    parsedResumeId: v.id("parsedResumes"),
    resumeJson: v.any(),
    guardrail: v.object({
      flagged: v.boolean(),
      issues: v.array(v.string()),
    }),
    // The "after" score shown in the deliverables view (banded high — proof the
    // optimization worked). Optional so pre-existing rows stay valid.
    afterScores: v.optional(
      v.object({
        interview: v.number(),
        ats: v.number(),
        keywordMatch: v.number(),
        formatting: v.number(),
        grammar: v.number(),
        readability: v.number(),
      })
    ),
    aiProviderMeta: v.optional(v.any()),
    createdAt: v.number(),
  }).index("by_orderId", ["orderId"]),

  coverLetters: defineTable({
    orderId: v.id("orders"),
    jobRole: v.string(),
    jobDescription: v.optional(v.string()),
    content: v.string(),
    aiProviderMeta: v.optional(v.any()),
    createdAt: v.number(),
  }).index("by_orderId", ["orderId"]),

  linkedinContent: defineTable({
    orderId: v.id("orders"),
    headline: v.string(),
    about: v.string(),
    skills: v.array(v.string()),
    summary: v.string(),
    aiProviderMeta: v.optional(v.any()),
    createdAt: v.number(),
  }).index("by_orderId", ["orderId"]),

  generatedAssets: defineTable({
    orderId: v.id("orders"),
    kind: v.union(
      v.literal("resume_pdf"),
      v.literal("resume_docx"),
      v.literal("cover_letter_pdf"),
      v.literal("cover_letter_docx")
    ),
    storageId: v.id("_storage"),
    pageCount: v.optional(v.number()),
    fitReport: v.optional(
      v.object({
        appliedLevel: v.number(),
        trimmedItemIds: v.array(v.string()),
        warning: v.optional(v.string()),
      })
    ),
    createdAt: v.number(),
  }).index("by_orderId", ["orderId"]),
});
