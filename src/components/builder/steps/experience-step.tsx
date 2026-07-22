"use client";

import { useForm, useFieldArray, type Control, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Briefcase, Plus } from "lucide-react";

import { newId } from "@/lib/resume-schema/defaults";
import type { Experience } from "@/lib/resume-schema/schema";
import { useBuilder } from "@/components/builder/builder-context";
import { StepShell } from "@/components/builder/step-shell";
import { EntryCard } from "@/components/builder/entry-card";
import { RepeatableTextList } from "@/components/builder/repeatable-text-list";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const ExperienceFormSchema = z.object({
  entries: z.array(
    z.object({
      id: z.string(),
      company: z.string().min(1, "Company is required"),
      role: z.string().min(1, "Role is required"),
      location: z.string().optional(),
      startDate: z.string().min(1, "Start date is required"),
      endDate: z.string().optional(),
      current: z.boolean(),
      bullets: z.array(z.object({ text: z.string().min(1, "Bullet can't be empty") })),
    })
  ),
});
type ExperienceForm = z.infer<typeof ExperienceFormSchema>;

function emptyEntry(): ExperienceForm["entries"][number] {
  return {
    id: newId(),
    company: "",
    role: "",
    location: "",
    startDate: "",
    endDate: "",
    current: false,
    bullets: [],
  };
}

function ExperienceEntryFields({
  control,
  register,
  index,
  onRemove,
  current,
}: {
  control: Control<ExperienceForm>;
  register: UseFormRegister<ExperienceForm>;
  index: number;
  onRemove: () => void;
  current: boolean;
}) {
  return (
    <EntryCard title={`Experience ${index + 1}`} onRemove={onRemove}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`experience.${index}.company`}>Company *</Label>
          <Input
            id={`experience.${index}.company`}
            placeholder="Acme Corp"
            {...register(`entries.${index}.company` as const)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`experience.${index}.role`}>Role *</Label>
          <Input
            id={`experience.${index}.role`}
            placeholder="Senior Software Engineer"
            {...register(`entries.${index}.role` as const)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`experience.${index}.location`}>Location</Label>
          <Input
            id={`experience.${index}.location`}
            placeholder="Remote"
            {...register(`entries.${index}.location` as const)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor={`experience.${index}.startDate`}>Start date *</Label>
            <Input
              id={`experience.${index}.startDate`}
              type="month"
              {...register(`entries.${index}.startDate` as const)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`experience.${index}.endDate`}>End date</Label>
            <Input
              id={`experience.${index}.endDate`}
              type="month"
              disabled={current}
              {...register(`entries.${index}.endDate` as const)}
            />
          </div>
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          className="size-4 rounded border-2 border-foreground accent-current"
          {...register(`entries.${index}.current` as const)}
        />
        I currently work here
      </label>
      <RepeatableTextList
        control={control}
        register={register}
        name={`entries.${index}.bullets`}
        label="Achievements / bullet points"
        placeholder="Led migration to TypeScript, cutting production bugs by 30%"
        addLabel="Add bullet"
      />
    </EntryCard>
  );
}

export function ExperienceStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { resume, setExperienceList } = useBuilder();

  const { control, register, handleSubmit, watch } = useForm<ExperienceForm>({
    resolver: zodResolver(ExperienceFormSchema),
    defaultValues: {
      entries: resume.experience.map((exp) => ({
        id: exp.id,
        company: exp.company,
        role: exp.role,
        location: exp.location ?? "",
        startDate: exp.startDate,
        endDate: exp.endDate ?? "",
        current: exp.current,
        bullets: exp.bullets.map((b) => ({ text: b.text })),
      })),
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "entries" });
  const currentFlags = watch("entries");

  function onSubmit(values: ExperienceForm) {
    const experience: Experience[] = values.entries.map((entry, i) => ({
      id: entry.id || newId(),
      company: entry.company,
      role: entry.role,
      location: entry.location || undefined,
      startDate: entry.startDate,
      endDate: entry.current ? null : entry.endDate || null,
      current: entry.current,
      bullets: entry.bullets
        .filter((b) => b.text.trim().length > 0)
        .map((b, bi) => ({ id: newId(), text: b.text.trim(), priority: 3, order: bi })),
      priority: 2,
      order: i,
    }));
    setExperienceList(experience);
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <StepShell
        eyebrow="STEP 3 OF 8"
        icon={Briefcase}
        title="Work experience"
        description="Add each role, most recent first. Skip this entirely if you don't have work experience yet — you can lean on projects and education instead."
        onBack={onBack}
      >
        <div className="space-y-4">
          {fields.map((field, index) => (
            <ExperienceEntryFields
              key={field.id}
              control={control}
              register={register}
              index={index}
              onRemove={() => remove(index)}
              current={Boolean(currentFlags?.[index]?.current)}
            />
          ))}
        </div>
        <Button type="button" variant="pill-outline" size="sm" onClick={() => append(emptyEntry())}>
          <Plus data-icon="inline-start" />
          Add experience
        </Button>
      </StepShell>
    </form>
  );
}
