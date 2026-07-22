import { SignUp } from "@clerk/nextjs";

import { isClerkConfigured } from "@/components/providers/app-providers";
import { AuthUnavailable } from "@/components/auth/auth-unavailable";

export default function SignUpPage() {
  if (!isClerkConfigured) return <AuthUnavailable />;
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <SignUp />
    </div>
  );
}
