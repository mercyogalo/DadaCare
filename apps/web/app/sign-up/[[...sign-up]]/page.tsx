import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

import { AuthLayout } from "@/components/auth-layout";
import { clerkAppearance } from "@/lib/clerk-appearance";

export default function SignUpPage() {
  return (
    <AuthLayout>
      <Suspense>
        <SignUp
          appearance={clerkAppearance}
          forceRedirectUrl="/onboarding"
          signInUrl="/sign-in"
        />
      </Suspense>
    </AuthLayout>
  );
}
