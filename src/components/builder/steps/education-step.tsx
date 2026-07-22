"use client";

import { useForm, useFieldArray, type Control, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { GraduationCap, Plus } from "lucide-react";

import { newId } from "@/lib/resume-schema/defaults";
import type { Education } from "@/lib/resume-schema/schema";
import { useBuilder } from "@/components/builder/builder-context";
import { StepShell } from "@/components/builder/step-shell";
import { EntryCard } from "@/components/builder/entry-card";
import { RepeatableTextList } from "@/components/builder/repeatable-text-list";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const EducationFormSchema = z.object({
  entries: z.array(
    z.object({
      id: z.string(),
      institution: z.string().min(1, "Institution is required"),
      degree: z.string().min(1, "Degree is required"),
      field: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      gpa: z.string().optional(),
      highlights: z.array(z.object({ text: z.string().min(1, "Can't be empty") })),
    })
  ),
});
type EducationForm = z.infer<typeof EducationFormSchema>;

function emptyEntry(): EducationForm["entries"][number] {
  return {
    id: newId(),
    institution: "",
    degree: "",
    field: "",
    startDate: "",
    endDate: "",
    gpa: "",
    highlights: [],
  };
}

function EducationEntryFields({
  control,
  register,
  index,
  onRemove,
}: {
  control: Control<EducationForm>;
  register: UseFormRegister<EducationForm>;
  index: number;
  onRemove: () => void;
}) {
  return (
    <EntryCard title={`Education ${index + 1}`} onRemove={onRemove}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`education.${index}.institution`}>Institution *</Label>
          <Input
            id={`education.${index}.institution`}
            placeholder="University of Texas at Austin"
            {...register(`entries.${index}.institution` as const)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`education.${index}.degree`}>Degree *</Label>
          <Input
            id={`education.${index}.degree`}
            placeholder="B.S. Computer Science"
            {...register(`entries.${index}.degree` as const)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`education.${index}.field`}>Field of study</Label>
          <Input
            id={`education.${index}.field`}
            placeholder="Computer Science"
            {...register(`entries.${index}.field` as const)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`education.${index}.gpa`}>GPA</Label>
          <Input
            id={`education.${index}.gpa`}
            placeholder="3.8 / 4.0"
            {...register(`entries.${index}.gpa` as const)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`education.${index}.startDate`}>Start date</Label>
          <Input
            id={`education.${index}.startDate`}
            type="month"
            {...register(`entries.${index}.startDate` as const)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`education.${index}.endDate`}>End date</Label>
          <Input
            id={`education.${index}.endDate`}
            type="month"
            {...register(`entries.${index}.endDate` as const)}
          />
        </div>
      </div>
      <RepeatableTextList
        control={control}
        register={register}
        name={`entries.${index}.highlights`}
        label="Highlights (coursework, honors, activities)"
        placeholder="Dean's List, 4 semesters"
        addLabel="Add highlight"
      />
    </EntryCard>
  );
}

export function EducationStep({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { resume, setEducationList } = useBuilder();

  const { control, register, handleSubmit } = useForm<EducationForm>({
    resolver: zodResolver(EducationFormSchema),
    defaultValues: {
      entries: resume.education.map((e) => ({
        id: e.id,
        institution: e.institution,
        degree: e.degree,
        field: e.field ?? "",
        startDate: e.startDate ?? "",
        endDate: e.endDate ?? "",
        gpa: e.gpa ?? "",
        highlights: e.highlights.map((h) => ({ text: h })),
      })),
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "entries" });

  function onSubmit(values: EducationForm) {
    const education: Education[] = values.entries.map((entry, i) => ({
      id: entry.id || newId(),
      institution: entry.institution,
      degree: entry.degree,
      field: entry.field || undefined,
      startDate: entry.startDate || undefined,
      endDate: entry.endDate || undefined,
      gpa: entry.gpa || undefined,
      highlights: entry.highlights.map((h) => h.text.trim()).filter(Boolean),
      order: i,
    }));
    setEducationList(education);
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <StepShell
        eyebrow="STEP 5 OF 8"
        icon={GraduationCap}
        title="Education"
        description="Degrees, bootcamps, or relevant certifications-in-progress. Most recent first."
        onBack={onBack}
      >
        <div className="space-y-4">
          {fields.map((field, index) => (
            <EducationEntryFields
              key={field.id}
              control={control}
              register={register}
              index={index}
              onRemove={() => remove(index)}
            />
          ))}
        </div>
        <Button type="button" variant="pill-outline" size="sm" onClick={() => append(emptyEntry())}>
          <Plus data-icon="inline-start" />
          Add education
        </Button>
      </StepShell>
    </form>
  );
}
