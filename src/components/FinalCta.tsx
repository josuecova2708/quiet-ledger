import { finalCta } from "@/content";
import { CtaLink } from "./tracking/CtaLink";

export function FinalCta() {
  return (
    <section className="mx-auto flex max-w-[1344px] flex-col items-center gap-7 px-8 py-28 text-center">
      <h2 className="m-0 leading-[.95] tracking-[-1.5px]">
        <span className="block text-[clamp(40px,6vw,84px)] font-extrabold">{finalCta.line1}</span>
        <span className="pixel mt-2 block text-[clamp(36px,5.4vw,74px)] text-accent">{finalCta.line2}</span>
      </h2>
      <CtaLink
        location="final"
        href="#join"
        className="cta inline-flex min-h-14 items-center px-8 font-mono text-sm font-medium tracking-[1.5px] no-underline"
      >
        {finalCta.cta}
      </CtaLink>
    </section>
  );
}
