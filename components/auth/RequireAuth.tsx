"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

import { GoogleSignInButton, useAuthUser } from "./AuthShell";

/**
 * Gate for pages that genuinely need an account (e.g. /account).
 * Shows a friendly Google sign-in prompt instead of redirecting.
 *
 * Do NOT wrap guest-friendly pages with this — checkout and favorites
 * must work without signing in.
 */
export default function RequireAuth({
  children,
  title = "Sign in to continue",
  message = "This page needs an account. Sign in with Google — it takes a few seconds, and there's no password to remember.",
}: {
  children: React.ReactNode;
  title?: string;
  message?: string;
}) {
  const user = useAuthUser();
  const pathname = usePathname();
  const [error, setError] = useState<string | null>(null);

  if (user === undefined) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label="Checking sign-in">
        <Loader2 className="h-6 w-6 animate-spin text-pink-700" aria-hidden="true" />
      </div>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-pink-50/60 px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-pink-100 bg-white px-6 py-8 text-center shadow-lg shadow-pink-100/60 sm:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
          <p className="mt-2 text-sm text-gray-600">{message}</p>
          <div className="mt-6">
            <GoogleSignInButton next={pathname || "/account"} onError={setError} />
          </div>
          {error ? (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}
          <p className="mt-5 text-sm text-gray-500">
            Just shopping?{" "}
            <Link href="/products" className="font-medium text-pink-700 underline-offset-2 hover:underline">
              Continue as a guest
            </Link>
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
