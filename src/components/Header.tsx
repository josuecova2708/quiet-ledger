import { header } from "@/content";
import { LogoMark } from "./Logo";

export function Header() {
  return (
    <header className="mx-auto flex max-w-[1344px] flex-wrap items-center justify-between gap-4 px-8 py-6">
      <a
        href="#top"
        aria-label={header.logoLabel}
        className="flex min-h-11 items-center gap-3 no-underline"
      >
        <LogoMark />
        <span className="pixel text-base tracking-[1px]">{header.wordmark}</span>
      </a>
      <a
        href="#join"
        className="inline-flex min-h-11 items-center border border-line-3 px-[18px] py-3 font-mono text-[13px] leading-[normal] tracking-[1.5px] no-underline"
      >
        {header.cta}
      </a>
    </header>
  );
}
