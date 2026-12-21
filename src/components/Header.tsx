import { header } from "@/content";
import { LogoMark } from "./Logo";
import { CtaLink } from "./tracking/CtaLink";

export function Header() {
  return (
    <header className="mx-auto flex max-w-[1344px] items-center justify-between gap-4 px-8 py-6">
      {/* Below 640px the header CTA is hidden: the sticky bottom CTA covers it. */}
      <a
        href="#top"
        aria-label={header.logoLabel}
        className="flex min-h-11 items-center gap-3 no-underline"
      >
        <LogoMark />
        <span className="pixel text-base tracking-[1px]">{header.wordmark}</span>
      </a>
      <CtaLink
        location="header"
        href="#join"
        className="hidden min-h-11 sm:inline-flex items-center border border-line-3 px-[18px] py-3 font-mono text-[13px] leading-[normal] tracking-[1.5px] no-underline"
      >
        {header.cta}
      </CtaLink>
    </header>
  );
}
