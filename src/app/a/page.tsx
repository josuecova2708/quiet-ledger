import { LandingPage } from "@/components/LandingPage";

/** Variant A, prerendered. Visitors reach it through `/` (src/proxy.ts rewrites, the URL stays `/`). */
export default function VariantA() {
  return <LandingPage variant="a" />;
}
