"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { stickyCta } from "@/content";
import { track } from "@/lib/tracking";
import { EMAIL_INPUT_ID } from "./LeadForm";

const FORM_ID = "join";

/** Mobile-only (< 768px) bottom CTA. Hidden while the hero form is on screen. */
export function StickyCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const form = document.getElementById(FORM_ID);
    if (!form || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting));
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    track("cta_click", { location: "sticky" });
    const form = document.getElementById(FORM_ID);
    const input = document.getElementById(EMAIL_INPUT_ID);
    if (!form || !input) return; // fall back to the plain #join anchor
    event.preventDefault();
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    form.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
    input.focus({ preventScroll: true });
  }

  return (
    <div
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] transition-transform duration-200 motion-reduce:transition-none md:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <a
        href={`#${FORM_ID}`}
        onClick={onClick}
        className="cta flex min-h-14 w-full items-center justify-center font-mono text-sm font-medium tracking-[1.5px] no-underline"
      >
        {stickyCta.cta}
      </a>
    </div>
  );
}
