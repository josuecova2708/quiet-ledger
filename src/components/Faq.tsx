import { faq } from "@/content";
import { Eyebrow } from "./Eyebrow";

/** Native <details>: works with no JavaScript. */
export function Faq() {
  return (
    <section className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1024px] flex-col gap-8 px-8 py-24">
        <Eyebrow as="h2">{faq.eyebrow}</Eyebrow>
        <div className="border-t border-line-2">
          {faq.items.map((item) => (
            <details key={item.q} className="group border-b border-line-2">
              <summary className="box-content flex min-h-11 items-center justify-between gap-6 py-6 text-xl leading-[normal] font-bold">
                {item.q}
                <span
                  aria-hidden="true"
                  className="pixel text-[22px] text-accent transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                >
                  +
                </span>
              </summary>
              <p className="m-0 mb-6 max-w-[720px] font-mono text-sm leading-[1.75] text-fg-2">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
