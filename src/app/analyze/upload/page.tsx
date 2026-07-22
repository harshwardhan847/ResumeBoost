import { redirect } from "next/navigation";

export default function AnalyzeUploadRedirect() {
  redirect("/dashboard/analyze");
}
