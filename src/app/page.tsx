import { Days } from "@/components/Days";
import { Faq } from "@/components/Faq";
import { FinalCta } from "@/components/FinalCta";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { EmailPreview } from "@/components/EmailPreview";
import { Problem } from "@/components/Problem";
import { RevealObserver } from "@/components/RevealObserver";
import { StickyCta } from "@/components/StickyCta";
import { DataLayerInit } from "@/components/tracking/DataLayerInit";
import { ScrollDepth } from "@/components/tracking/ScrollDepth";

export default function Home() {
  return (
    <>
      {/* Phase 4 replaces the fixed "a" with the visitor's assigned variant. */}
      <DataLayerInit variant="a" />
      <Header />
      <main>
        <Hero variant="a" />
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
