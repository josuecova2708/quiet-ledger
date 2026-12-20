import type { CSSProperties } from "react";
import { hero, type Variant } from "@/content";
import { HeroMedia } from "./HeroMedia";
import { LeadForm } from "./LeadForm";

/**
 * Pixel line that "types in" once on load with pure CSS (no JS).
 * The full text is in the HTML from the start: a screen-reader/SEO copy plus
 * per-letter spans that only change opacity, so there is no layout shift.
 */
function TypedLine({ text }: { text: string }) {
  const chars = Array.from(text);
  const letters = chars.filter((c) => c !== "\n").length;
  const step = Math.min(55, Math.floor(900 / letters)); // whole line in ≤ 0.9s
  let n = 0;
  const spans = chars.map((c, k) => {
    if (c === "\n") return "\n";
    const delay = n++ * step;
    return (
      <span key={k} className="type-ch" style={{ "--d": `${delay}ms` } as CSSProperties}>
        {c}
      </span>
    );
  });
  return (
    <>
      <span className="sr-only">{text.replace(/\n/g, " ")}</span>
      <span aria-hidden="true">{spans}</span>
    </>
  );
}

export function Hero({ variant = "a" }: { variant?: Variant }) {
  const headline = hero.headline[variant];
  return (
    <section
      id="top"
      className="mx-auto flex max-w-[1344px] flex-wrap items-center gap-14 px-8 pt-[72px] pb-24"
    >
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-7">
        <p className="m-0 font-mono text-xs leading-[normal] tracking-[2px] text-muted">{hero.eyebrow}</p>
        <h1 className="m-0 leading-[.92] tracking-[-2px]">
          <span className="block text-[clamp(56px,8vw,112px)] font-extrabold">{headline.line1}</span>
          <span className="pixel mt-3 block text-[clamp(44px,6.4vw,90px)] leading-none tracking-normal whitespace-pre-line">
            <TypedLine text={headline.line2} />
          </span>
        </h1>
        <p className="m-0 max-w-[560px] font-mono text-base leading-[1.7] text-fg-2">{hero.sub}</p>
        <LeadForm variant={variant} />
        <p className="m-0 font-mono text-xs leading-[normal] text-faint">{hero.microcopy}</p>
      </div>
      <div className="min-w-0 flex-[1_1_380px]">
        <HeroMedia />
      </div>
    </section>
  );
}
