// Writes the Day 1 email (from src/content.ts) to emails/ for pasting into n8n.
// Usage: npm run email   (uses NEXT_PUBLIC_SITE_URL for the absolute header-image URL)
import { mkdir, writeFile } from "node:fs/promises";
import { dayOneEmail, dayOneEmailHtml, dayOneEmailText } from "../src/content.ts";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const dir = new URL("../emails/", import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL("day-1.html", dir), dayOneEmailHtml(siteUrl));
await writeFile(new URL("day-1.txt", dir), `Subject: ${dayOneEmail.subject}\n\n${dayOneEmailText()}\n`);
console.log(`Wrote emails/day-1.html and emails/day-1.txt (images from ${siteUrl})`);
