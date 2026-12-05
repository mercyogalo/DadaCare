import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

import { AuthLayout } from "@/components/auth-layout";
import { Wordmark } from "@/components/wordmark";
import { clerkAppearance } from "@/lib/clerk-appearance";

export default function SignInPage() {
  return (
    <AuthLayout>
      <div className="hidden items-center justify-between lg:flex">
        <Wordmark />
      </div>
      <div>
        <h1 className="font-headline text-3xl font-semibold lg:text-4xl">Welcome back, sister.</h1>
        <p className="mt-2 text-lg text-text-muted">Your space is waiting for you.</p>
      </div>
      <Suspense>
        <SignIn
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
          signUpUrl="/sign-up"
        />
      </Suspense>
    </AuthLayout>
  );
}
