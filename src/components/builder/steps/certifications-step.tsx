"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Award, Plus } from "lucide-react";

import { newId } from "@/lib/resume-schema/defaults";
import type { Certification } from "@/lib/resume-schema/schema";
import { useBuilder } from "@/components/builder/builder-context";
import { StepShell } from "@/components/builder/step-shell";
import { EntryCard } from "@/components/builder/entry-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const CertificationsFormSchema = z.object({
  entries: z.array(
    z.object({
      id: z.string(),
      name: z.string().min(1, "Certification name is required"),
      issuer: z.string().optional(),
      date: z.string().optional(),
      url: z.union([z.literal(""), z.string().url("Must be a valid URL")]),
    })
  ),
});
type CertificationsForm = z.infer<typeof CertificationsFormSchema>;

function emptyEntry(): CertificationsForm["entries"][number] {
  return { id: newId(), name: "", issuer: "", date: "", url: "" };
}

export function CertificationsStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { resume, setCertificationList } = useBuilder();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CertificationsForm>({
    resolver: zodResolver(CertificationsFormSchema),
    defaultValues: {
      entries: resume.certifications.map((c) => ({
        id: c.id,
        name: c.name,
        issuer: c.issuer ?? "",
        date: c.date ?? "",
        url: c.url ?? "",
      })),
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "entries" });

  function onSubmit(values: CertificationsForm) {
    const certifications: Certification[] = values.entries.map((entry, i) => ({
      id: entry.id || newId(),
      name: entry.name,
      issuer: entry.issuer || undefined,
      date: entry.date || undefined,
      url: entry.url || undefined,
      priority: 4,
      order: i,
    }));
    setCertificationList(certifications);
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <StepShell
        eyebrow="STEP 7 OF 8"
        icon={Award}
        title="Certifications"
        description="Licenses, certificates, or credentials worth calling out. Optional."
        onBack={onBack}
      >
        <div className="space-y-4">
          {fields.map((field, index) => (
            <EntryCard
              key={field.id}
              title={`Certification ${index + 1}`}
              onRemove={() => remove(index)}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`certifications.${index}.name`}>Name *</Label>
                  <Input
                    id={`certifications.${index}.name`}
                    placeholder="AWS Certified Solutions Architect"
                    {...register(`entries.${index}.name` as const)}
                  />
                  {errors.entries?.[index]?.name && (
                    <p className="text-xs text-destructive">
                      {errors.entries[index]?.name?.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`certifications.${index}.issuer`}>Issuer</Label>
                  <Input
                    id={`certifications.${index}.issuer`}
                    placeholder="Amazon Web Services"
                    {...register(`entries.${index}.issuer` as const)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`certifications.${index}.date`}>Date</Label>
                  <Input
                    id={`certifications.${index}.date`}
                    type="month"
                    {...register(`entries.${index}.date` as const)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`certifications.${index}.url`}>Verification URL</Label>
                  <Input
                    id={`certifications.${index}.url`}
                    placeholder="https://credly.com/..."
                    {...register(`entries.${index}.url` as const)}
                  />
                  {errors.entries?.[index]?.url && (
                    <p className="text-xs text-destructive">
                      {errors.entries[index]?.url?.message}
                    </p>
                  )}
                </div>
              </div>
            </EntryCard>
          ))}
        </div>
        <Button type="button" variant="pill-outline" size="sm" onClick={() => append(emptyEntry())}>
          <Plus data-icon="inline-start" />
          Add certification
        </Button>
      </StepShell>
    </form>
  );
}
