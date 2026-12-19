import Image from "next/image";
import type { CSSProperties } from "react";
import { dayOneEmail, emailPreview } from "@/content";
import { Eyebrow } from "./Eyebrow";

/** HTML/CSS mockup of the Day 1 email. Copy comes from the same object n8n sends. */
export function EmailPreview() {
  const shown = dayOneEmail.paragraphs.slice(0, emailPreview.previewParagraphs);
  const last = shown.length - 1;

  return (
    <section className="mx-auto flex max-w-[1344px] flex-col gap-8 px-8 pb-24">
      <Eyebrow as="h2">{emailPreview.eyebrow}</Eyebrow>

      {/* Five days, filled one by one when the row scrolls into view. */}
      <div data-reveal="squares" aria-hidden="true" className="flex gap-2.5">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="progress-sq" style={{ "--i": i } as CSSProperties} />
        ))}
      </div>

      <article className="max-w-[680px] border border-line-3 bg-field">
        <dl className="m-0 grid grid-cols-1 gap-x-4 gap-y-1 border-b border-line-2 px-4 py-5 font-mono text-[13px] leading-[1.5] sm:grid-cols-[72px_1fr] sm:gap-y-2 sm:px-6">
          <dt className="text-faint">{emailPreview.fromLabel}</dt>
          <dd className="m-0 min-w-0 break-words text-fg-2">
            {`${dayOneEmail.fromName} <${dayOneEmail.fromEmail}>`}
          </dd>
          <dt className="mt-2 text-faint sm:mt-0">{emailPreview.subjectLabel}</dt>
          <dd className="m-0 min-w-0 font-sans text-base leading-[1.35] font-bold text-fg">{dayOneEmail.subject}</dd>
        </dl>

        <Image
          src={dayOneEmail.headerImage.src}
          width={dayOneEmail.headerImage.width}
          height={dayOneEmail.headerImage.height}
          alt={dayOneEmail.headerImage.alt}
          sizes="(min-width: 768px) 680px, calc(100vw - 64px)"
          className="block h-auto w-full"
        />

        <div className="flex flex-col gap-4 px-4 pt-7 pb-6 sm:px-6">
          {shown.map((text, i) => (
            <p
              key={i}
              className={`m-0 font-mono text-sm leading-[1.75] text-fg-2 ${
                // The cut-off: last paragraph clipped to ~2.5 lines and faded out.
                i === last ? "max-h-[61px] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_25%,transparent)]" : ""
              }`}
            >
              {text}
            </p>
          ))}
          <p className="m-0 mt-2 flex items-center gap-2.5 border-t border-line-2 pt-5 font-mono text-xs tracking-[1.5px] text-muted">
            <span aria-hidden="true" className="text-accent">■</span>
            {emailPreview.continueLabel}
          </p>
        </div>
      </article>

      <p className="m-0 font-mono text-xs leading-[normal] tracking-[1px] text-faint">{emailPreview.meta}</p>
    </section>
  );
}
