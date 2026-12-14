"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import {
  AuthShell,
  GoogleSignInButton,
  SignedInCard,
  safeNext,
  useAuthUser,
} from "@/components/auth/AuthShell";

function SignInContent() {
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const user = useAuthUser();
  const [error, setError] = useState<string | null>(null);

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in with Google to see your orders, saved addresses, and favorites. No password to remember."
      footer={
        <>
          New to Glowify?{" "}
          <Link
            href={`/sign-up${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="font-semibold text-pink-700 underline-offset-2 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      {user === undefined ? (
        <div className="flex items-center justify-center py-6" role="status" aria-label="Checking sign-in">
          <Loader2 className="h-6 w-6 animate-spin text-pink-700" aria-hidden="true" />
        </div>
      ) : user ? (
        <SignedInCard user={user} next={next} />
      ) : (
        <>
          <GoogleSignInButton next={next} onError={setError} />
          {error ? (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}
          <p className="text-center text-xs text-gray-500">
            We only use your Google name, email, and profile photo for your account. Nothing is
            posted anywhere.
          </p>
        </>
      )}
    </AuthShell>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Loading">
          <Loader2 className="h-6 w-6 animate-spin text-pink-700" aria-hidden="true" />
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}
