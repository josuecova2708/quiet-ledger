import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { LogoMark } from "@/components/Logo";
import { DataLayerInit } from "@/components/tracking/DataLayerInit";
import { GenerateLead } from "@/components/tracking/GenerateLead";
import { thankYou } from "@/content";

export const metadata: Metadata = {
  title: thankYou.title,
  description: thankYou.description,
  alternates: { canonical: "/thank-you" },
  // Only reachable after signing up; keep it out of search results.
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <>
      <DataLayerInit />
      <GenerateLead />
      <header className="mx-auto flex max-w-[1344px] items-center px-8 py-6">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Full page loads on purpose: GTM "All Pages" tags (Meta PageView) must fire on every page. See TRACKING.md. */}
        <a href="/" className="flex min-h-11 items-center gap-3 font-mono text-[13px] tracking-[1.5px] no-underline">
          <LogoMark />
          {thankYou.back}
        </a>
      </header>
      <main className="mx-auto flex max-w-[1344px] flex-col gap-10 px-8 pt-12 pb-28">
        <div className="flex flex-col gap-7">
          <p className="m-0 font-mono text-xs leading-[normal] tracking-[2px] text-muted">{thankYou.eyebrow}</p>
          <h1 className="m-0 leading-[.92] tracking-[-2px]">
            <span className="block text-[clamp(56px,8vw,112px)] font-extrabold">{thankYou.line1}</span>
            <span className="pixel mt-3 block text-[clamp(36px,5.4vw,74px)] leading-none tracking-normal text-accent">
              {thankYou.line2}
            </span>
          </h1>
          {/* Day 1 of 5: first square filled. */}
          <div aria-hidden="true" className="flex gap-2.5">
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className={`progress-sq ${i > 0 ? "bg-transparent!" : ""}`} />
            ))}
          </div>
          <p className="m-0 max-w-[620px] font-mono text-base leading-[1.7] text-fg-2">{thankYou.body}</p>
        </div>
        <section className="flex max-w-[620px] flex-col gap-4 border-t border-line-2 pt-8">
          <h2 className="pixel m-0 text-xl leading-[normal] text-accent">{thankYou.tipsTitle}</h2>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {thankYou.tips.map((tip) => (
              <li key={tip} className="flex gap-3 font-mono text-sm leading-[1.75] text-fg-2">
                <span aria-hidden="true" className="text-muted">■</span>
                {tip}
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
