"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { Loader2, LogOut } from "lucide-react";

import { auth } from "@/lib/firebase";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Auth helpers (Google sign-in only)                                  */
/* ------------------------------------------------------------------ */

/** Current Firebase user: `undefined` while loading, `null` when signed out. */
export function useAuthUser(): User | null | undefined {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    if (!auth) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no Firebase app: settle as signed out
      setUser(null);
      return;
    }
    return onAuthStateChanged(auth, (u) => setUser(u), () => setUser(null));
  }, []);

  return user;
}

/** Only allow same-site redirect targets (no open redirects). */
export function safeNext(next: string | null | undefined, fallback = "/account"): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return fallback;
}

/** Turn Firebase auth errors into messages a customer can act on. */
export function friendlyAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code ?? "")
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Sign-in was cancelled. Tap “Continue with Google” whenever you're ready.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.";
    case "auth/operation-not-allowed":
      return "Google sign-in isn't switched on yet. Please contact us and we'll sort it out — you can still check out as a guest.";
    case "auth/unauthorized-domain":
      return "Google sign-in isn't available on this web address yet. You can still check out as a guest.";
    case "auth/network-request-failed":
      return "Network problem while signing in. Check your connection and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a minute and try again.";
    default:
      return "Couldn't sign in with Google. Please try again, or continue as a guest.";
  }
}

/** Open the Google sign-in popup. Throws with a friendly message on failure. */
export async function signInWithGoogle(): Promise<User> {
  if (!auth) {
    throw new Error("Sign-in isn't available right now. You can still check out as a guest.");
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (err) {
    throw new Error(friendlyAuthError(err));
  }
}

export async function signOutUser(): Promise<void> {
  if (auth) await signOut(auth);
}

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5L1.3 17.2C3.3 21.2 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4L1.3 6.8C.5 8.4 0 10.1 0 12s.5 3.6 1.3 5.2l3.9-2.8z"
      />
      <path
        fill="#EA4335"
        d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.8 1.3 6.8l3.9 2.8c.9-2.9 3.6-4.9 6.8-4.9z"
      />
    </svg>
  );
}

type GoogleSignInButtonProps = {
  label?: string;
  /** Where to go after sign-in (defaults to /account). */
  next?: string | null;
  disabled?: boolean;
  onError?: (message: string) => void;
  onSignedIn?: (user: User) => void;
};

export function GoogleSignInButton({
  label = "Continue with Google",
  next,
  disabled,
  onError,
  onSignedIn,
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    try {
      const user = await signInWithGoogle();
      onSignedIn?.(user);
      router.push(safeNext(next));
    } catch (err) {
      onError?.(err instanceof Error ? err.message : friendlyAuthError(err));
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || busy}
      aria-busy={busy}
      className="flex w-full items-center justify-center gap-3 rounded-full border border-gray-300 bg-white px-6 py-3 text-base font-semibold text-gray-800 shadow-sm transition hover:border-pink-300 hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {busy ? (
        <Loader2 className="h-5 w-5 animate-spin text-pink-700" aria-hidden="true" />
      ) : (
        <GoogleMark className="h-5 w-5" />
      )}
      {busy ? "Opening Google…" : label}
    </button>
  );
}

/** Signed-in summary with sign-out, shown on the auth pages. */
export function SignedInCard({ user, next }: { user: User; next?: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-2xl border border-pink-100 bg-pink-50/70 px-4 py-3">
        {user.photoURL ? (
          // Google profile photos come from googleusercontent.com, which is
          // not in next.config remotePatterns, so a plain img is used here.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.photoURL}
            alt=""
            width={44}
            height={44}
            className="h-11 w-11 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-pink-700 text-lg font-semibold text-white"
          >
            {(user.displayName || user.email || "G").charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 text-left">
          <p className="truncate font-semibold text-gray-900">
            {user.displayName || "Signed in"}
          </p>
          {user.email ? <p className="truncate text-sm text-gray-600">{user.email}</p> : null}
        </div>
      </div>
      <button
        type="button"
        onClick={() => router.push(safeNext(next))}
        className="w-full rounded-full bg-pink-700 px-6 py-3 text-base font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2"
      >
        Continue to my account
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await signOutUser();
          } finally {
            setBusy(false);
          }
        }}
        className="flex w-full items-center justify-center gap-2 rounded-full px-6 py-2 text-sm font-medium text-gray-600 transition hover:text-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 disabled:opacity-50"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        {busy ? "Signing out…" : "Sign out"}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page shell                                                          */
/* ------------------------------------------------------------------ */

type AuthShellProps = {
  title: string;
  subtitle: string;
  highlight?: string;
  footer: ReactNode;
  children: ReactNode;
  className?: string;
};

export function AuthShell({
  title,
  subtitle,
  highlight = site.name,
  footer,
  children,
  className,
}: AuthShellProps) {
  return (
    <main className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-pink-50/60 px-4 py-10 sm:px-6">
      <div
        className={cn(
          "w-full max-w-4xl overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-lg shadow-pink-100/60",
          className,
        )}
      >
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="hidden flex-col justify-between bg-pink-700 p-10 text-white lg:flex">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-pink-200">
                {highlight}
              </p>
              <h2 className="mt-4 font-display text-4xl font-semibold leading-tight">
                Gentle skincare, made simple.
              </h2>
              <p className="mt-4 max-w-sm text-pink-100">
                Track your orders, save your delivery addresses, and keep your
                favorites in one place.
              </p>
            </div>
            <ul className="space-y-2 text-sm text-pink-100">
              <li>Cash on delivery, bKash and Nagad accepted</li>
              <li>Free standard delivery on orders over $50</li>
              <li>Guest checkout always available — no account needed</li>
            </ul>
          </div>

          <div className="px-6 py-8 sm:px-10 sm:py-10">
            <div className="mx-auto w-full max-w-md">
              <p className="text-xs font-semibold uppercase tracking-widest text-pink-700 lg:hidden">
                {highlight}
              </p>
              <h1 className="mt-1 text-2xl font-semibold text-gray-900 sm:text-3xl">{title}</h1>
              <p className="mt-2 text-sm text-gray-600 sm:text-base">{subtitle}</p>

              <div className="mt-6 space-y-4">{children}</div>

              <div className="mt-6 border-t border-gray-100 pt-4 text-center text-sm text-gray-600">
                {footer}
              </div>
              <p className="mt-3 text-center text-xs text-gray-500">
                Prefer not to sign in?{" "}
                <Link href="/products" className="font-medium text-pink-700 underline-offset-2 hover:underline">
                  Shop as a guest
                </Link>{" "}
                — checkout and favorites work without an account.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
