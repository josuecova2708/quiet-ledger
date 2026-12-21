import { hero, type Variant } from "@/content";
import { HeroMedia } from "./HeroMedia";
import { LeadForm } from "./LeadForm";

/**
 * Pixel line, fully visible from first paint. Only a terminal-style cursor after
 * it animates (CSS, compositor-friendly opacity). It is absolutely positioned in a
 * zero-width box, so it never shifts or wraps the text.
 */
function PixelLine({ text }: { text: string }) {
  return (
    <>
      {text}
      <span aria-hidden="true" className="relative">
        <span className="type-cursor">_</span>
      </span>
    </>
  );
}

export function Hero({ variant = "a" }: { variant?: Variant }) {
  const headline = hero.headline[variant];
  return (
    <section
      id="top"
      className="mx-auto flex max-w-[1344px] flex-col items-center gap-14 px-8 pt-[72px] pb-24 min-[900px]:flex-row"
    >
      <div className="flex w-full min-w-0 flex-col gap-7 min-[900px]:flex-[999_1_560px]">
        <p className="m-0 font-mono text-xs leading-[normal] tracking-[2px] text-muted">{hero.eyebrow}</p>
        <h1 className="m-0 leading-[.92] tracking-[-2px]">
          <span className="block text-[clamp(56px,8vw,112px)] font-extrabold">{headline.line1}</span>{" "}
          <span className="pixel mt-3 block text-[clamp(44px,6.4vw,90px)] leading-none tracking-normal whitespace-pre-line">
            <PixelLine text={headline.line2} />
          </span>
        </h1>
        <p className="m-0 max-w-[560px] font-mono text-base leading-[1.7] text-fg-2">{hero.sub}</p>
        <LeadForm variant={variant} />
        <p className="m-0 font-mono text-xs leading-[normal] text-faint">{hero.microcopy}</p>
      </div>
      {/* Stacked (< 900px): capped at 420px and centred under the form. */}
      <div className="w-full max-w-[420px] min-w-0 min-[900px]:max-w-none min-[900px]:flex-[1_1_380px]">
        <HeroMedia />
      </div>
    </section>
  );
}
