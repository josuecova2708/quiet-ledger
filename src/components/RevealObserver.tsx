"use client";

import { useEffect } from "react";

/**
 * Tiny one-shot reveal helper. Every element with `data-reveal` gets `data-revealed`
 * the first time it scrolls into view; CSS in globals.css does the animation.
 * Elements that enter together get a staggered `--stagger` delay in DOM order.
 * Hidden "before" states only apply under `html[data-js]` and no-preference motion,
 * so content is always visible without JS or with reduced motion.
 */
export function RevealObserver() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])"));
    const reveal = (el: HTMLElement) => el.setAttribute("data-revealed", "");

    if (!("IntersectionObserver" in window)) {
      elements.forEach(reveal);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target as HTMLElement)
          .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
          .forEach((el, index) => {
            el.style.setProperty("--stagger", `${index * 90}ms`);
            reveal(el);
            observer.unobserve(el);
          });
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return null;
}
