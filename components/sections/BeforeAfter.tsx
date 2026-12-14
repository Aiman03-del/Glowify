"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronsLeftRight } from "lucide-react";

export default function BeforeAfter() {
  const [pos, setPos] = useState(50);

  return (
    <section aria-labelledby="before-after-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Real routines, real time</p>
          <h2 id="before-after-heading" className="mt-1 font-display text-3xl font-bold text-pink-950 sm:text-4xl">
            Eight weeks of consistency
          </h2>
          <p className="mt-4 max-w-lg leading-relaxed text-gray-700">
            Drag the slider. This is the kind of change a simple routine makes over about two
            months: gentle cleansing, a hydrating serum, barrier cream at night and SPF 50
            every morning. No filters, no overnight promises — skin renews slowly, and honest
            products work with that pace.
          </p>
          <ul className="mt-5 space-y-2 text-gray-800">
            {["Calmer, less reactive skin", "More even tone and softer dark spots", "Hydration that lasts through the day"].map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-pink-600" /> {item}
              </li>
            ))}
          </ul>
          <Link href="/quiz"
            className="mt-7 inline-block rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
            Build my routine
          </Link>
        </div>

        <div className="relative mx-auto w-full max-w-lg select-none">
          <div className="relative aspect-[600/560] overflow-hidden rounded-[2rem] shadow-xl shadow-pink-900/10 ring-1 ring-pink-100">
            <Image src="/assets/after.svg" alt="Illustration of skin after eight weeks of a Glowify routine — brighter and more even"
              fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <Image src="/assets/before.svg" alt="Illustration of skin before starting the routine — dull with visible spots"
                fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
            <span className="absolute left-4 top-4 rounded-full bg-pink-950/80 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">Before</span>
            <span className="absolute right-4 top-4 rounded-full bg-pink-700 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">After</span>
            <div aria-hidden className="absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }} />
            <div aria-hidden
              className="absolute top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-pink-800 shadow-lg ring-1 ring-pink-200"
              style={{ left: `${pos}%` }}>
              <ChevronsLeftRight className="h-5 w-5" />
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label="Reveal before and after comparison"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
          <p className="mt-3 text-center text-xs text-gray-500">Illustrated comparison. Individual results vary with skin type and consistency.</p>
        </div>
      </div>
    </section>
  );
}
