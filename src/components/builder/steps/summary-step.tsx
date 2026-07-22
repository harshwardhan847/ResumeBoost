"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FileText } from "lucide-react";

import { useBuilder } from "@/components/builder/builder-context";
import { StepShell } from "@/components/builder/step-shell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const SummaryFormSchema = z.object({ text: z.string() });
type SummaryForm = z.infer<typeof SummaryFormSchema>;

export function SummaryStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { resume, update } = useBuilder();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SummaryForm>({
    resolver: zodResolver(SummaryFormSchema),
    defaultValues: resume.summary,
  });

  function onSubmit(values: SummaryForm) {
    update({ summary: values });
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <StepShell
        eyebrow="STEP 2 OF 8"
        icon={FileText}
        title="Sum yourself up in a few sentences"
        description="Two to four sentences on your experience, strengths, and what you're aiming for. Optional — you can skip this and add it later."
        onBack={onBack}
      >
        <div className="space-y-1.5">
          <Label htmlFor="summary-text">Professional summary</Label>
          <Textarea
            id="summary-text"
            rows={6}
            placeholder="Frontend engineer with 5 years building accessible, high-performance web apps. Led a team of 3 to ship a design system used across 12 products. Looking to bring that same rigor to a product-focused team."
            {...register("text")}
          />
          {errors.text && <p className="text-xs text-destructive">{errors.text.message}</p>}
        </div>
      </StepShell>
    </form>
  );
}
