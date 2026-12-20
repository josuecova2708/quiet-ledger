// Writes the Day 1 email (from src/content.ts) to emails/ for pasting into n8n.
//
// Usage:  NEXT_PUBLIC_SITE_URL=https://your-site.vercel.app npm run email
// (or set NEXT_PUBLIC_SITE_URL in .env.local). Email clients such as Gmail can only load
// images from a public absolute https URL, so this script refuses anything else.
import { mkdir, writeFile } from "node:fs/promises";
import { dayOneEmail, dayOneEmailHtml, dayOneEmailImageUrl, dayOneEmailText } from "../src/content.ts";

function fail(message) {
  console.error(`\nnpm run email: ${message}\n`);
  console.error("Set it to the deployed site, e.g.  NEXT_PUBLIC_SITE_URL=https://quiet-ledger.vercel.app npm run email\n");
  process.exit(1);
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
if (!siteUrl) fail("NEXT_PUBLIC_SITE_URL is not set.");

let imageUrl;
try {
  imageUrl = new URL(dayOneEmailImageUrl(siteUrl));
} catch {
  fail(`NEXT_PUBLIC_SITE_URL is not a valid URL: "${siteUrl}"`);
}
if (imageUrl.protocol !== "https:") fail(`the header image URL must be absolute https, got ${imageUrl}`);
if (/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(imageUrl.hostname) || imageUrl.hostname.endsWith(".local")) {
  fail(`the header image URL points at a local machine (${imageUrl}); Gmail cannot reach it.`);
}

const html = dayOneEmailHtml(siteUrl);
// Belt and braces: every <img src> in the output must be absolute https.
const badSrc = [...html.matchAll(/<img[^>]*\ssrc="([^"]*)"/g)].map((m) => m[1]).filter((src) => !src.startsWith("https://"));
if (badSrc.length) fail(`non-https image src in the email HTML: ${badSrc.join(", ")}`);

const dir = new URL("../emails/", import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL("day-1.html", dir), html);
await writeFile(new URL("day-1.txt", dir), `Subject: ${dayOneEmail.subject}\n\n${dayOneEmailText()}\n`);
console.log(`Wrote emails/day-1.html and emails/day-1.txt\nHeader image: ${imageUrl}`);
