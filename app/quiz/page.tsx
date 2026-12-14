import type { Metadata } from "next";
import SkinQuiz from "@/components/product/SkinQuiz";

export const metadata: Metadata = {
  title: "Skin Quiz — Find Your Routine | Glowify",
  description:
    "Answer five quick questions about your skin, concerns and budget, and get a Glowify routine picked for you.",
  alternates: { canonical: "/quiz" },
  openGraph: {
    title: "Skin Quiz — Find Your Routine | Glowify",
    description: "Five questions, one routine built around your skin.",
    type: "website",
  },
};

export default function QuizPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Find your routine</h1>
        <p className="mx-auto mt-3 max-w-xl text-gray-600">
          Five quick questions about your skin, and we will put together a
          cleanser-to-sunscreen routine that fits your skin and your budget.
        </p>
      </header>
      <SkinQuiz />
    </main>
  );
}
