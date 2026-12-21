import { LandingPage } from "@/components/LandingPage";

/**
 * Safety net only: src/proxy.ts rewrites every request for `/` to /a or /b, so this
 * page is never served while the proxy runs. If it ever is skipped, `/` still works
 * and shows the control (A) instead of a 404.
 */
export default function Home() {
  return <LandingPage variant="a" />;
}
