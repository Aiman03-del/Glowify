"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

import {
  AuthShell,
  GoogleSignInButton,
  SignedInCard,
  safeNext,
  useAuthUser,
} from "@/components/auth/AuthShell";

const BENEFITS = [
  "See your orders and track delivery in one place",
  "Save delivery addresses for faster checkout",
  "Keep your favorites synced to your account",
  "Faster checkout with your name and email filled in",
];

function SignUpContent() {
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const user = useAuthUser();
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <AuthShell
      title="Create your account"
      subtitle="One tap with Google — no password to create or remember."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={`/sign-in${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="font-semibold text-pink-700 underline-offset-2 hover:underline"
          >
            Sign in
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
          <ul className="space-y-2.5">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2.5 text-sm text-gray-700">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pink-100">
                  <Check className="h-3.5 w-3.5 text-pink-700" aria-hidden="true" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>

          <label
            htmlFor="signup-terms"
            className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-pink-100 bg-pink-50/60 px-4 py-3 text-sm text-gray-700"
          >
            <input
              id="signup-terms"
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
            />
            <span>
              I agree to Glowify&rsquo;s{" "}
              <Link href="/terms" className="font-medium text-pink-700 underline-offset-2 hover:underline">
                terms of service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-medium text-pink-700 underline-offset-2 hover:underline">
                privacy policy
              </Link>
              , and to receiving order updates by email and phone.
            </span>
          </label>

          <GoogleSignInButton
            label="Sign up with Google"
            next={next}
            disabled={!agreed}
            onError={setError}
          />
          {!agreed ? (
            <p className="text-center text-xs text-gray-500">
              Tick the box above to enable Google sign-up.
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}
        </>
      )}
    </AuthShell>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Loading">
          <Loader2 className="h-6 w-6 animate-spin text-pink-700" aria-hidden="true" />
        </div>
      }
    >
      <SignUpContent />
    </Suspense>
  );
}
