"use client";

import { RequireAuth } from "@/components/dashboard/require-auth";
import { ActivityAuthed } from "@/components/dashboard/activity-authed";

export default function DashboardActivityPage() {
  return (
    <RequireAuth>
      <ActivityAuthed />
    </RequireAuth>
  );
}
