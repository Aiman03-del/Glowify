"use client";

import { usePathname } from "next/navigation";
import { PropsWithChildren, useEffect, useRef } from "react";

export default function PageTransition({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    // Skip the initial load (browser restores scroll); on route changes,
    // start at the top unless the link targets an in-page anchor.
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.location.hash) return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return (
    <div key={pathname} className="animate-[page-in_240ms_ease-out]">
      <style>{`@keyframes page-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { @keyframes page-in { from { opacity: 1; } to { opacity: 1; } } }`}</style>
      {children}
    </div>
  );
}
