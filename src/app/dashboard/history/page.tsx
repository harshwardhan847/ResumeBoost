"use client";

import { RequireAuth } from "@/components/dashboard/require-auth";
import { HistoryAuthed } from "@/components/dashboard/history-authed";

export default function DashboardHistoryPage() {
  return (
    <RequireAuth
      title="Sign in to see your analysis history"
      description="Every resume you've analyzed shows up here once you're signed in."
    >
      <HistoryAuthed />
    </RequireAuth>
  );
}
