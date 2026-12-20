"use client";

import { useEffect } from "react";
import { track, type ScrollPercent } from "@/lib/tracking";

const MARKS: ScrollPercent[] = [25, 50, 75, 90];

/**
 * scroll_depth at 25/50/75/90%, each once per page view. Depth = bottom of the viewport as a
 * share of the page height (same definition as GTM's built-in Scroll Depth trigger).
 * Fires only on real scrolling, never on load.
 */
export function ScrollDepth() {
  useEffect(() => {
    const sent = new Set<ScrollPercent>();
    let frame = 0;

    const measure = () => {
      frame = 0;
      const height = document.documentElement.scrollHeight;
      if (height <= 0) return;
      const percent = ((window.scrollY + window.innerHeight) / height) * 100;
      for (const mark of MARKS) {
        if (percent >= mark && !sent.has(mark)) {
          sent.add(mark);
          track("scroll_depth", { percent: mark });
        }
      }
      if (sent.size === MARKS.length) window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
