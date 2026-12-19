import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { legal } from "@/content";

const page = legal.terms;

export const metadata: Metadata = {
  title: `${page.title} — Quiet Ledger`,
  description: page.description,
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return <LegalPage title={page.title} sections={page.sections} />;
}
