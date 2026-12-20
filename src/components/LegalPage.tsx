import { legal } from "@/content";
import { Footer } from "./Footer";
import { LogoMark } from "./Logo";
import { DataLayerInit } from "./tracking/DataLayerInit";

type Props = {
  title: string;
  sections: { heading: string; body: string }[];
};

export function LegalPage({ title, sections }: Props) {
  return (
    <>
      <DataLayerInit />
      <header className="mx-auto flex max-w-[1344px] items-center px-8 py-6">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Full page loads on purpose: GTM "All Pages" tags (Meta PageView) must fire on every page. See TRACKING.md. */}
        <a href="/" className="flex min-h-11 items-center gap-3 font-mono text-[13px] tracking-[1.5px] no-underline">
          <LogoMark />
          {legal.backLabel}
        </a>
      </header>
      <main className="mx-auto flex max-w-[720px] flex-col gap-10 px-8 pt-12 pb-24">
        <div className="flex flex-col gap-4">
          <h1 className="m-0 text-[clamp(40px,6vw,64px)] leading-none font-extrabold tracking-[-1.5px]">{title}</h1>
          <p className="m-0 font-mono text-xs tracking-[2px] text-muted">LAST UPDATED · {legal.updated.toUpperCase()}</p>
        </div>
        {sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-3">
            <h2 className="pixel m-0 text-xl text-accent">{section.heading.toUpperCase()}</h2>
            <p className="m-0 font-mono text-sm leading-[1.75] text-fg-2">{section.body}</p>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
