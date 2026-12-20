import type { Metadata, Viewport } from "next";
import { Inter_Tight, JetBrains_Mono, Silkscreen } from "next/font/google";
import { GoogleTagManager } from "@/components/tracking/GoogleTagManager";
import { site } from "@/content";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const silkscreen = Silkscreen({
  variable: "--font-silkscreen",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: site.title,
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: "/",
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${jetbrainsMono.variable} ${silkscreen.variable}`}
      // The inline script below adds data-js before first paint.
      suppressHydrationWarning
    >
      <head>
        {/* Scroll-reveal "before" states apply only when JS runs (see globals.css). */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.setAttribute("data-js","")` }} />
      </head>
      <body>
        {children}
        <GoogleTagManager />
      </body>
    </html>
  );
}
