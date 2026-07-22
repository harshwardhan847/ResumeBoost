"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Wrench, Plus } from "lucide-react";

import { newId } from "@/lib/resume-schema/defaults";
import type { SkillGroup } from "@/lib/resume-schema/schema";
import { useBuilder } from "@/components/builder/builder-context";
import { StepShell } from "@/components/builder/step-shell";
import { EntryCard } from "@/components/builder/entry-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const SkillsFormSchema = z.object({
  entries: z.array(
    z.object({
      id: z.string(),
      label: z.string().min(1, "Group label is required"),
      items: z.string().min(1, "Add at least one skill"),
    })
  ),
});
type SkillsForm = z.infer<typeof SkillsFormSchema>;

function emptyEntry(): SkillsForm["entries"][number] {
  return { id: newId(), label: "", items: "" };
}

function splitItems(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function SkillsStep({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { resume, setSkillList } = useBuilder();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SkillsForm>({
    resolver: zodResolver(SkillsFormSchema),
    defaultValues: {
      entries: resume.skills.map((s) => ({ id: s.id, label: s.label, items: s.items.join(", ") })),
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "entries" });

  function onSubmit(values: SkillsForm) {
    const skills: SkillGroup[] = values.entries.map((entry, i) => ({
      id: entry.id || newId(),
      label: entry.label,
      items: splitItems(entry.items),
      order: i,
    }));
    setSkillList(skills);
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <StepShell
        eyebrow="STEP 6 OF 8"
        icon={Wrench}
        title="Skills"
        description="Group related skills — languages, frameworks, tools. Optional, but strong keyword coverage helps with ATS scans."
        onBack={onBack}
      >
        <div className="space-y-4">
          {fields.map((field, index) => (
            <EntryCard
              key={field.id}
              title={`Group ${index + 1}`}
              onRemove={() => remove(index)}
            >
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_2fr]">
                <div className="space-y-1.5">
                  <Label htmlFor={`skills.${index}.label`}>Label *</Label>
                  <Input
                    id={`skills.${index}.label`}
                    placeholder="Languages"
                    {...register(`entries.${index}.label` as const)}
                  />
                  {errors.entries?.[index]?.label && (
                    <p className="text-xs text-destructive">
                      {errors.entries[index]?.label?.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`skills.${index}.items`}>Skills *</Label>
                  <Input
                    id={`skills.${index}.items`}
                    placeholder="TypeScript, Python, Go"
                    {...register(`entries.${index}.items` as const)}
                  />
                  <p className="text-xs text-muted-foreground">Comma-separated.</p>
                  {errors.entries?.[index]?.items && (
                    <p className="text-xs text-destructive">
                      {errors.entries[index]?.items?.message}
                    </p>
                  )}
                </div>
              </div>
            </EntryCard>
          ))}
        </div>
        <Button type="button" variant="pill-outline" size="sm" onClick={() => append(emptyEntry())}>
          <Plus data-icon="inline-start" />
          Add skill group
        </Button>
      </StepShell>
    </form>
  );
}
