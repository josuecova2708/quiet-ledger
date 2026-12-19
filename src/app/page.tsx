import { Days } from "@/components/Days";
import { Faq } from "@/components/Faq";
import { FinalCta } from "@/components/FinalCta";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Instructor } from "@/components/Instructor";
import { Problem } from "@/components/Problem";
import { StickyCta } from "@/components/StickyCta";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero variant="a" />
        <Problem />
        <Days />
        <Instructor />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      {/* Room for the sticky CTA so it never covers the footer disclaimer on mobile. */}
      <div aria-hidden="true" className="h-[calc(81px+env(safe-area-inset-bottom))] md:hidden" />
      <StickyCta />
    </>
  );
}
