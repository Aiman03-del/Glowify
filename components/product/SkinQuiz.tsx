"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Check, RotateCcw, ShoppingBag, Sparkles,
} from "lucide-react";
import type { Product } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";
import { formatPrice } from "@/lib/site";
import Stars from "@/components/ui/Stars";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";

type Answers = {
  skin: string;
  concern: string;
  sensitivity: string;
  budget: string;
  routine: string;
};

const questions: {
  key: keyof Answers;
  title: string;
  hint: string;
  options: { value: string; label: string; sub?: string }[];
}[] = [
  {
    key: "skin",
    title: "How does your skin usually feel?",
    hint: "Think about a normal day, a few hours after washing your face.",
    options: [
      { value: "Dry", label: "Dry", sub: "Tight, flaky or rough" },
      { value: "Oily", label: "Oily", sub: "Shiny, especially on the forehead and nose" },
      { value: "Combination", label: "Combination", sub: "Oily T-zone, drier cheeks" },
      { value: "Sensitive", label: "Sensitive", sub: "Easily red, itchy or reactive" },
    ],
  },
  {
    key: "concern",
    title: "What would you most like to fix?",
    hint: "Pick the one that bothers you the most right now.",
    options: [
      { value: "Dryness", label: "Dryness", sub: "Skin feels thirsty and tight" },
      { value: "Dullness", label: "Dullness", sub: "Tired, uneven glow" },
      { value: "Dark Spots", label: "Dark spots", sub: "Marks and uneven tone" },
      { value: "Acne", label: "Breakouts", sub: "Spots and congestion" },
      { value: "Pores", label: "Visible pores", sub: "Mostly around the nose" },
      { value: "Sensitivity", label: "Redness & sensitivity", sub: "Skin reacts to almost everything" },
    ],
  },
  {
    key: "sensitivity",
    title: "How does your skin react to new products?",
    hint: "Be honest — this helps us keep your routine gentle.",
    options: [
      { value: "high", label: "It often stings or goes red", sub: "I need the gentlest options" },
      { value: "medium", label: "Occasionally a little reactive", sub: "Most things are fine" },
      { value: "low", label: "Rarely any problem", sub: "My skin handles actives well" },
    ],
  },
  {
    key: "budget",
    title: "What budget feels right for a full routine?",
    hint: "We will lean toward products that keep the total in range.",
    options: [
      { value: "low", label: "Under $70", sub: "Keep it lean and simple" },
      { value: "mid", label: "$70 – $110", sub: "A balanced routine" },
      { value: "high", label: "No strict limit", sub: "Best match first" },
    ],
  },
  {
    key: "routine",
    title: "How much time do you want to spend?",
    hint: "A routine you actually stick to beats a long one you skip.",
    options: [
      { value: "simple", label: "Keep it simple", sub: "3 steps, morning and night" },
      { value: "standard", label: "A proper routine", sub: "4 steps with a treatment serum" },
      { value: "full", label: "The full ritual", sub: "5 steps, I enjoy skincare time" },
    ],
  },
];

const budgetCap: Record<string, number> = { low: 70, mid: 110, high: Infinity };

function score(p: Product, a: Answers, stepCount: number): number {
  let s = p.rating;
  if (p.skinTypes.includes(a.skin)) s += 3;
  if (p.concerns.includes(a.concern)) s += 3;
  if (a.sensitivity === "high") {
    if (p.skinTypes.includes("Sensitive")) s += 2;
    if (p.tags.includes("Fragrance-Free")) s += 1.5;
    if (p.concerns.includes("Sensitivity")) s += 1;
  }
  const perItem = budgetCap[a.budget] / stepCount;
  if (Number.isFinite(perItem) && p.price > perItem) s -= (p.price - perItem) / 8;
  if (p.stock === 0) s -= 100;
  return s;
}

function pick(products: Product[], category: string, a: Answers, stepCount: number, used: Set<number>) {
  return products
    .filter((p) => p.category === category && !used.has(p.id))
    .sort((x, y) => score(y, a, stepCount) - score(x, a, stepCount))[0];
}

type Step = { label: string; when: string; product: Product };

function buildRoutine(products: Product[], a: Answers): Step[] {
  const plan: { label: string; when: string; category: string }[] = [
    { label: "Cleanse", when: "Morning & night", category: "Cleanser" },
    ...(a.routine === "full"
      ? [{ label: "Tone", when: "Morning & night, after cleansing", category: "Toner" }]
      : []),
    ...(a.routine !== "simple"
      ? [{ label: "Treat", when: "Morning or night, before moisturizer", category: "Serum" }]
      : []),
    { label: "Moisturize", when: "Morning & night", category: "Moisturizer" },
    { label: "Protect", when: "Every morning, last step", category: "Sunscreen" },
  ];
  const used = new Set<number>();
  const steps: Step[] = [];
  for (const item of plan) {
    const product = pick(products, item.category, a, plan.length, used);
    if (product) {
      used.add(product.id);
      steps.push({ label: item.label, when: item.when, product });
    }
  }
  return steps;
}

export default function SkinQuiz() {
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { openCart } = useUI();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const done = step >= questions.length;

  const routine = useMemo(
    () => (done ? buildRoutine(products, answers as Answers) : []),
    [done, answers],
  );
  const total = routine.reduce((sum, s) => sum + s.product.price, 0);

  function choose(value: string) {
    setAnswers((a) => ({ ...a, [questions[step].key]: value }));
    setStep((s) => s + 1);
  }

  function retake() {
    setAnswers({});
    setStep(0);
  }

  if (done) {
    const a = answers as Answers;
    return (
      <div className="mx-auto mt-10 max-w-3xl">
        <div className="rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-sm sm:p-8">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pink-100">
            <Sparkles className="h-7 w-7 text-pink-700" aria-hidden />
          </span>
          <h2 className="mt-4 text-2xl font-bold text-gray-900">Your Glowify routine</h2>
          <p className="mx-auto mt-2 max-w-md text-gray-600">
            Built for <strong className="text-gray-900">{a.skin.toLowerCase()} skin</strong> with a
            focus on <strong className="text-gray-900">{a.concern.toLowerCase()}</strong>.
            Use it consistently for 4–6 weeks before judging the results.
          </p>
          <p className="mt-4 text-sm text-gray-600">
            Routine total{" "}
            <span className="text-xl font-bold text-pink-800">{formatPrice(total)}</span>
            {Number.isFinite(budgetCap[a.budget]) && total <= budgetCap[a.budget] && (
              <span className="ml-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
                Within your budget
              </span>
            )}
          </p>
        </div>

        <ol className="mt-6 space-y-4">
          {routine.map((s, i) => (
            <li
              key={s.product.id}
              className="flex gap-4 rounded-3xl border border-pink-100 bg-white p-4 shadow-sm sm:items-center sm:p-5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-700 text-sm font-bold text-white" aria-hidden>
                {i + 1}
              </span>
              <Link href={`/products/${s.product.id}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-pink-50" aria-label={`View ${s.product.name}`}>
                <Image src={s.product.images[0]} alt={s.product.name} fill sizes="80px" className="object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-pink-800">
                  Step {i + 1} · {s.label}
                </p>
                <Link href={`/products/${s.product.id}`} className="mt-0.5 block font-semibold text-gray-900 hover:text-pink-800">
                  {s.product.name}
                </Link>
                <p className="mt-0.5 text-sm text-gray-600">{s.when}</p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="font-bold text-pink-800">{formatPrice(s.product.price)}</span>
                  {s.product.reviewCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-gray-600">
                      <Stars rating={s.product.rating} /> {s.product.rating}
                    </span>
                  )}
                </p>
              </div>
              <button
                disabled={s.product.stock === 0}
                onClick={() => { addToCart({ product: s.product }); openCart(); }}
                aria-label={`Add ${s.product.name} to cart`}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 self-center rounded-full border border-pink-700 bg-white px-4 text-sm font-semibold text-pink-800 transition hover:bg-pink-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400 focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">Add</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => {
              routine.forEach((s) => addToCart({ product: s.product }));
              openCart();
            }}
            className="inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-full bg-pink-700 px-6 py-3.5 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden />
            Add full routine to cart · {formatPrice(total)}
          </button>
          <button
            onClick={retake}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-pink-200 bg-white px-6 py-3.5 font-semibold text-pink-900 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
          >
            <RotateCcw className="h-5 w-5" aria-hidden /> Retake quiz
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600">
          Want to explore more?{" "}
          <Link
            href={`/products?concern=${encodeURIComponent(a.concern)}&skin=${encodeURIComponent(a.skin)}`}
            className="font-medium text-pink-800 underline underline-offset-2 hover:text-pink-900"
          >
            See all products for {a.concern.toLowerCase()}
          </Link>
        </p>
        <p className="mt-3 text-center text-xs text-gray-500">
          This quiz is a friendly starting point, not medical advice. Patch-test new
          products, and see a dermatologist for persistent skin concerns.
        </p>
      </div>
    );
  }

  const q = questions[step];
  const progress = Math.round((step / questions.length) * 100);

  return (
    <div className="mx-auto mt-10 max-w-2xl">
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>Question {step + 1} of {questions.length}</span>
        <span>{progress}%</span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-pink-100"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Quiz progress"
      >
        <div className="h-full rounded-full bg-pink-700 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <fieldset className="mt-8 rounded-3xl border border-pink-100 bg-white p-6 shadow-sm sm:p-8">
        <legend className="float-left w-full text-2xl font-bold text-gray-900">{q.title}</legend>
        <p className="clear-both pt-2 text-sm text-gray-600">{q.hint}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {q.options.map((o) => {
            const active = answers[q.key] === o.value;
            return (
              <button
                key={o.value}
                onClick={() => choose(o.value)}
                aria-pressed={active}
                className={`flex min-h-16 items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700 ${
                  active
                    ? "border-pink-700 bg-pink-50"
                    : "border-pink-100 bg-white hover:border-pink-300 hover:bg-pink-50/60"
                }`}
              >
                <span>
                  <span className="block font-semibold text-gray-900">{o.label}</span>
                  {o.sub && <span className="mt-0.5 block text-sm text-gray-600">{o.sub}</span>}
                </span>
                {active
                  ? <Check className="h-5 w-5 shrink-0 text-pink-700" aria-hidden />
                  : <ArrowRight className="h-5 w-5 shrink-0 text-pink-300" aria-hidden />}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-center justify-between">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-pink-900 transition hover:bg-pink-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-pink-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back
        </button>
        <p className="text-sm text-gray-500">Tap an answer to continue</p>
      </div>
    </div>
  );
}
