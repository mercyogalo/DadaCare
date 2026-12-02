import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

import { AuthLayout } from "@/components/auth-layout";
import { clerkAppearance } from "@/lib/clerk-appearance";

export default function SignInPage() {
  return (
    <AuthLayout>
      <Suspense>
        <SignIn
          appearance={clerkAppearance}
          forceRedirectUrl="/dashboard"
          signUpUrl="/sign-up"
        />
      </Suspense>
    </AuthLayout>
  );
}
