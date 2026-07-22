"use client";

import { RequireAuth } from "@/components/dashboard/require-auth";
import { OverviewAuthed } from "@/components/dashboard/overview-authed";

export default function DashboardPage() {
  return (
    <RequireAuth>
      <OverviewAuthed />
    </RequireAuth>
  );
}
