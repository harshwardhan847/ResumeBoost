"use client";

import {
  useFieldArray,
  type Control,
  type FieldValues,
  type ArrayPath,
  type Path,
  type UseFormRegister,
} from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * A repeatable list of single-line text rows (experience/project bullets,
 * education highlights). Each row is `{ text: string }`; the parent step
 * maps that down to a plain `string[]` on submit.
 */
export function RepeatableTextList<T extends FieldValues>({
  control,
  register,
  name,
  label,
  placeholder,
  addLabel = "Add line",
}: {
  control: Control<T>;
  register: UseFormRegister<T>;
  name: ArrayPath<T>;
  label: string;
  placeholder?: string;
  addLabel?: string;
}) {
  const { fields, append, remove } = useFieldArray({ control, name });

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      {fields.length === 0 && (
        <p className="text-sm text-muted-foreground/80 italic">Nothing added yet.</p>
      )}
      <div className="space-y-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-center gap-2">
            <Input
              placeholder={placeholder}
              {...register(`${name}.${index}.text` as Path<T>)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => remove(index)}
              aria-label="Remove line"
              className="shrink-0 text-muted-foreground hover:text-destructive"
            >
              <Trash2 />
            </Button>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="pill-outline"
        size="sm"
        onClick={() => append({ text: "" } as Parameters<typeof append>[0])}
      >
        <Plus data-icon="inline-start" />
        {addLabel}
      </Button>
    </div>
  );
}
