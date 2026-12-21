import { LandingPage } from "@/components/LandingPage";

/** Variant B, prerendered. Visitors reach it through `/` (src/proxy.ts rewrites, the URL stays `/`). */
export default function VariantB() {
  return <LandingPage variant="b" />;
}
