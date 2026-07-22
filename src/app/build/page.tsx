import { redirect } from "next/navigation";

// The resume builder now lives inside the dashboard (auth-gated).
export default function BuildRedirect() {
  redirect("/dashboard/build");
}
