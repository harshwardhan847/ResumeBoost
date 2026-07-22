"use client";

import { RequireAuth } from "@/components/dashboard/require-auth";
import { GenerateAuthed } from "@/components/dashboard/generate-authed";

export default function DashboardGeneratePage() {
  return (
    <RequireAuth>
      <GenerateAuthed />
    </RequireAuth>
  );
}
