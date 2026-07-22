"use client";

import { RequireAuth } from "@/components/dashboard/require-auth";
import { PaymentsAuthed } from "@/components/dashboard/payments-authed";

export default function DashboardPaymentsPage() {
  return (
    <RequireAuth
      title="Sign in to see your payment history"
      description="Every order you've placed, with its status and amount, lives here."
    >
      <PaymentsAuthed />
    </RequireAuth>
  );
}
