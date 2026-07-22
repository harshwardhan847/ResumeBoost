"use client";

import { useForm, useFieldArray, type Control, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FolderKanban, Plus } from "lucide-react";

import { newId } from "@/lib/resume-schema/defaults";
import type { Project } from "@/lib/resume-schema/schema";
import { useBuilder } from "@/components/builder/builder-context";
import { StepShell } from "@/components/builder/step-shell";
import { EntryCard } from "@/components/builder/entry-card";
import { RepeatableTextList } from "@/components/builder/repeatable-text-list";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const ProjectFormSchema = z.object({
  entries: z.array(
    z.object({
      id: z.string(),
      name: z.string().min(1, "Project name is required"),
      description: z.string().optional(),
      link: z.union([z.literal(""), z.string().url("Must be a valid URL")]),
      techStack: z.string().optional(),
      bullets: z.array(z.object({ text: z.string().min(1, "Bullet can't be empty") })),
    })
  ),
});
type ProjectForm = z.infer<typeof ProjectFormSchema>;

function emptyEntry(): ProjectForm["entries"][number] {
  return { id: newId(), name: "", description: "", link: "", techStack: "", bullets: [] };
}

function splitTechStack(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function ProjectEntryFields({
  control,
  register,
  index,
  onRemove,
}: {
  control: Control<ProjectForm>;
  register: UseFormRegister<ProjectForm>;
  index: number;
  onRemove: () => void;
}) {
  return (
    <EntryCard title={`Project ${index + 1}`} onRemove={onRemove}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`projects.${index}.name`}>Project name *</Label>
          <Input
            id={`projects.${index}.name`}
            placeholder="Resume Boost"
            {...register(`entries.${index}.name` as const)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`projects.${index}.link`}>Link</Label>
          <Input
            id={`projects.${index}.link`}
            placeholder="https://github.com/you/project"
            {...register(`entries.${index}.link` as const)}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`projects.${index}.description`}>Description</Label>
        <Textarea
          id={`projects.${index}.description`}
          rows={3}
          placeholder="A side project that does X for Y users."
          {...register(`entries.${index}.description` as const)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`projects.${index}.techStack`}>Tech stack</Label>
        <Input
          id={`projects.${index}.techStack`}
          placeholder="React, Node.js, PostgreSQL"
          {...register(`entries.${index}.techStack` as const)}
        />
        <p className="text-xs text-muted-foreground">Comma-separated.</p>
      </div>
      <RepeatableTextList
        control={control}
        register={register}
        name={`entries.${index}.bullets`}
        label="Highlights"
        placeholder="Built a real-time sync engine handling 10k events/sec"
        addLabel="Add bullet"
      />
    </EntryCard>
  );
}

export function ProjectsStep({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { resume, setProjectList } = useBuilder();

  const { control, register, handleSubmit } = useForm<ProjectForm>({
    resolver: zodResolver(ProjectFormSchema),
    defaultValues: {
      entries: resume.projects.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description ?? "",
        link: p.link ?? "",
        techStack: p.techStack.join(", "),
        bullets: p.bullets.map((b) => ({ text: b.text })),
      })),
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "entries" });

  function onSubmit(values: ProjectForm) {
    const projects: Project[] = values.entries.map((entry, i) => ({
      id: entry.id || newId(),
      name: entry.name,
      description: entry.description || undefined,
      link: entry.link || undefined,
      techStack: splitTechStack(entry.techStack),
      bullets: entry.bullets
        .filter((b) => b.text.trim().length > 0)
        .map((b, bi) => ({ id: newId(), text: b.text.trim(), priority: 3, order: bi })),
      priority: 4,
      order: i,
    }));
    setProjectList(projects);
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <StepShell
        eyebrow="STEP 4 OF 8"
        icon={FolderKanban}
        title="Projects"
        description="Side projects, open source, freelance work, or school projects that show off your skills. Optional."
        onBack={onBack}
      >
        <div className="space-y-4">
          {fields.map((field, index) => (
            <ProjectEntryFields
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
          Add project
        </Button>
      </StepShell>
    </form>
  );
}
