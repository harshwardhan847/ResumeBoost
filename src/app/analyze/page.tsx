import { redirect } from "next/navigation";

// The analysis flow now lives inside the dashboard (auth-gated). Keep this
// path as a redirect so old links/bookmarks still resolve.
export default function AnalyzeRedirect() {
  redirect("/dashboard/analyze");
}
