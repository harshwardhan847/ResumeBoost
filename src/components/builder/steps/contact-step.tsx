"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { User, Plus } from "lucide-react";

import { useBuilder } from "@/components/builder/builder-context";
import { StepShell } from "@/components/builder/step-shell";
import { EntryCard } from "@/components/builder/entry-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

// A local (non-`.default()`) mirror of ContactSchema — RHF needs the input
// and output types of the resolver's schema to match exactly, which zod's
// `.default()` on `links` breaks when reused directly.
const ContactFormSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().optional(),
  location: z.string().optional(),
  links: z.array(
    z.object({
      label: z.string().min(1, "Label is required"),
      url: z.string().url("Must be a valid URL"),
    })
  ),
});
type ContactForm = z.infer<typeof ContactFormSchema>;

export function ContactStep({ onNext }: { onNext: () => void }) {
  const { resume, update } = useBuilder();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactForm>({
    resolver: zodResolver(ContactFormSchema),
    defaultValues: resume.contact,
  });

  const { fields, append, remove } = useFieldArray({ control, name: "links" });

  function onSubmit(values: ContactForm) {
    update({ contact: values });
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <StepShell
        eyebrow="STEP 1 OF 8"
        icon={User}
        title="Let's start with the basics"
        description="This is how employers and ATS software will identify and reach you."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full name *</Label>
            <Input id="fullName" placeholder="Jordan Rivera" {...register("fullName")} />
            {errors.fullName && (
              <p className="text-xs text-destructive">{errors.fullName.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              placeholder="jordan@email.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" placeholder="(555) 012-3456" {...register("phone")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input id="location" placeholder="Austin, TX" {...register("location")} />
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Links
          </p>
          {fields.length === 0 && (
            <p className="text-sm text-muted-foreground/80 italic">
              Optional — add a portfolio, GitHub, or professional profile URL.
            </p>
          )}
          <div className="space-y-3">
            {fields.map((field, index) => (
              <EntryCard
                key={field.id}
                title={`Link ${index + 1}`}
                onRemove={() => remove(index)}
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor={`links.${index}.label`}>Label</Label>
                    <Input
                      id={`links.${index}.label`}
                      placeholder="Portfolio"
                      {...register(`links.${index}.label` as const)}
                    />
                    {errors.links?.[index]?.label && (
                      <p className="text-xs text-destructive">
                        {errors.links[index]?.label?.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`links.${index}.url`}>URL</Label>
                    <Input
                      id={`links.${index}.url`}
                      placeholder="https://example.com"
                      {...register(`links.${index}.url` as const)}
                    />
                    {errors.links?.[index]?.url && (
                      <p className="text-xs text-destructive">
                        {errors.links[index]?.url?.message}
                      </p>
                    )}
                  </div>
                </div>
              </EntryCard>
            ))}
          </div>
          <Button
            type="button"
            variant="pill-outline"
            size="sm"
            onClick={() => append({ label: "", url: "" })}
          >
            <Plus data-icon="inline-start" />
            Add link
          </Button>
        </div>
      </StepShell>
    </form>
  );
}
