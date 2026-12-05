import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

import { AuthLayout } from "@/components/auth-layout";
import { Wordmark } from "@/components/wordmark";
import { clerkAppearance } from "@/lib/clerk-appearance";

export default function SignUpPage() {
  return (
    <AuthLayout kicker="Create a private space that is yours.">
      <div className="hidden items-center justify-between lg:flex">
        <Wordmark />
      </div>
      <div>
        <h1 className="font-headline text-3xl font-semibold lg:text-4xl">Create your safe space.</h1>
        <p className="mt-2 text-lg text-text-muted">
          Use the same details you sign in with. We will take you straight to your dashboard.
        </p>
      </div>
      <Suspense>
        <SignUp
          appearance={{
            ...clerkAppearance,
            elements: {
              headerTitle: "hidden",
              headerSubtitle: "hidden",
              card: "bg-transparent shadow-none p-0",
              footer: "bg-transparent",
            },
          }}
          forceRedirectUrl="/dashboard"
          signInUrl="/sign-in"
        />
      </Suspense>
    </AuthLayout>
  );
}
