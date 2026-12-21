import type { Variant } from "@/content";
import { Days } from "./Days";
import { Faq } from "./Faq";
import { FinalCta } from "./FinalCta";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { EmailPreview } from "./EmailPreview";
import { Problem } from "./Problem";
import { RevealObserver } from "./RevealObserver";
import { StickyCta } from "./StickyCta";
import { DataLayerInit } from "./tracking/DataLayerInit";
import { ScrollDepth } from "./tracking/ScrollDepth";


/** The whole landing page. Rendered statically once per variant: /a and /b (see src/proxy.ts). */
export function LandingPage({ variant }: { variant: Variant }) {
  return (
    <>
      <DataLayerInit variant={variant} />
      <Header />
      <main>
        <Hero variant={variant} />
        <Problem />
        <Days />
        <EmailPreview />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      {/* Room for the sticky CTA so it never covers the footer disclaimer on mobile. */}
      <div aria-hidden="true" className="h-[calc(81px+env(safe-area-inset-bottom))] md:hidden" />
      <StickyCta />
      <RevealObserver />
      <ScrollDepth />
    </>
  );
}
