"use client";

import { RequireAuth } from "@/components/dashboard/require-auth";
import { DownloadsAuthed } from "@/components/dashboard/downloads-authed";

export default function DashboardDownloadsPage() {
  return (
    <RequireAuth
      title="Sign in to see your downloads"
      description="Your purchased resumes, cover letters, and LinkedIn content live here."
    >
      <DownloadsAuthed />
    </RequireAuth>
  );
}
