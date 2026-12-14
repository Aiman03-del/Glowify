import type { Metadata } from "next";
import Link from "next/link";
import { Leaf } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist or has moved.",
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-pink-50 text-pink-700">
        <Leaf className="h-8 w-8" aria-hidden />
      </span>
      <p className="mt-6 text-sm font-bold uppercase tracking-widest text-pink-800">Error 404</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-pink-950 sm:text-5xl">
        This page has wandered off
      </h1>
      <p className="mt-4 max-w-md leading-relaxed text-gray-700">
        The page you are looking for does not exist or may have moved. Your glow, however,
        is right where you left it.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/"
          className="rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
          Go home
        </Link>
        <Link href="/products"
          className="rounded-full bg-white px-6 py-3 font-semibold text-pink-900 ring-2 ring-pink-200 transition hover:ring-pink-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
          Browse products
        </Link>
        <Link href="/quiz"
          className="rounded-full bg-white px-6 py-3 font-semibold text-pink-900 ring-2 ring-pink-200 transition hover:ring-pink-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
          Take the Skin Quiz
        </Link>
      </div>
    </main>
  );
}
