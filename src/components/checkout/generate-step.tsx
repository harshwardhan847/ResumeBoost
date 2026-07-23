"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { ArrowRight, Loader2, MessageSquarePlus, Sparkles } from "lucide-react";
import posthog from "posthog-js";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { BrutalCard } from "@/components/ui/brutal-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export interface Followup {
  id: string;
  question: string;
  section: string;
  experienceId?: string;
}

/**
 * Post-payment step: the user answers the AI's gap-filling questions, then
 * triggers generation. Their answers are folded into the resume (as their own
 * real facts) by the optimize pipeline. Shown on the checkout-success page and
 * the dashboard order view until generation has been kicked off.
 */
export function GenerateStep({
  orderId,
  analysisId,
  followups,
  initialAnswers,
}: {
  orderId: string;
  analysisId: string | null;
  followups: Followup[];
  initialAnswers: { id: string; answer: string }[];
}) {
  const saveAnswers = useMutation(api.analyses.saveFollowupAnswers);
  const startGeneration = useMutation(api.orders.startGeneration);
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialAnswers.map((a) => [a.id, a.answer]))
  );
  const [busy, setBusy] = useState(false);

  async function handleGenerate() {
    setBusy(true);
    try {
      if (followups.length > 0 && analysisId) {
        await saveAnswers({
          id: analysisId as Id<"analyses">,
          answers: followups.map((f) => ({
            id: f.id,
            answer: answers[f.id] ?? "",
          })),
        });
      }
      await startGeneration({ orderId: orderId as Id<"orders"> });
      posthog.capture("resume_generation_started", {
        followup_question_count: followups.length,
        answered_followup_count: followups.filter(
          (followup) => Boolean(answers[followup.id]?.trim())
        ).length,
      });
      // The order's `generationStartedAt` flips reactively and the parent
      // swaps this step for the "Generating…" state — so we keep `busy` true.
    } catch {
      toast.error("Couldn't start generating. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <Badge variant="success">PAID</Badge>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          {followups.length > 0
            ? "Answer a few questions, then we build your resume"
            : "You're all set — let's build your resume"}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {followups.length > 0
            ? "These fill the gaps we found. Your answers become real content on your optimized resume — the more you add, the higher it scores."
            : "We'll optimize your resume, fit it to one page, and render your files."}
        </p>
      </div>

      {followups.length > 0 && (
        <div className="mt-8 space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="size-5 text-brand" />
            <h2 className="text-lg font-bold tracking-tight">
              Strengthen your resume
            </h2>
          </div>
          {followups.map((f, i) => (
            <BrutalCard key={f.id} className="p-5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-brand text-xs font-bold text-brand-foreground">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <label
                    htmlFor={`fq-${f.id}`}
                    className="block text-sm font-semibold"
                  >
                    {f.question}
                  </label>
                  <Textarea
                    id={`fq-${f.id}`}
                    className="mt-2"
                    rows={2}
                    placeholder="Your answer… (optional)"
                    value={answers[f.id] ?? ""}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [f.id]: e.target.value,
                      }))
                    }
                    disabled={busy}
                  />
                </div>
              </div>
            </BrutalCard>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-col items-center gap-3">
        <Button
          variant="pill"
          size="xl"
          onClick={handleGenerate}
          disabled={busy}
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          Generate my resume
          <ArrowRight className="size-4" />
        </Button>
        {followups.length > 0 && (
          <p className="text-sm text-muted-foreground">
            You can skip any question — but answers make a real difference.
          </p>
        )}
      </div>
    </div>
  );
}
