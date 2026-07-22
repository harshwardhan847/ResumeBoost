import { RequireAuth } from "@/components/dashboard/require-auth";
import { UploadAnalyzeFlow } from "@/components/analyze/upload-flow";

export default function UploadPage() {
  return (
    <div className="px-4 py-16 sm:px-6 lg:px-8">
      <RequireAuth
        title="Sign in to analyze your resume"
        description="Create a free account to get 3 free resume analyses every day."
      >
        <UploadAnalyzeFlow />
      </RequireAuth>
    </div>
  );
}
