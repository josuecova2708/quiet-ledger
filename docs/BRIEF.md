# Quiet Ledger — Landing 1 brief

Portfolio project for a "Landing Page Builder (AI-assisted)" role in a direct-response,
fintech/crypto-education company. The page must prove: fast build with AI tools,
conversion structure, mobile quality, tracking/pixels, A/B testing, and forms wired
to downstream tools.

**Concept project.** Fictional brand. No fake testimonials, student counts, return
figures or invented people. Footer keeps the "Not financial advice" disclaimer.

## Design

`docs/design-reference.html` is the approved design (static, variant A). Match it
closely: colors, fonts (Inter Tight, JetBrains Mono, Silkscreen), spacing, section
order, copy. Visual rules: near-black background, ONE accent (#F2B544) used only
for CTAs and small highlights, no gradients, no purple, no emoji, no drop shadows.

## Stack

- Next.js (App Router) + TypeScript + Tailwind, deployed on Vercel.
- Routes: `/` (landing), `/thank-you`, `/privacy`, `/terms` (short real pages).
- All copy in `src/content.ts` so it can be changed quickly.
- Static rendering; client JS only for the form, hero media, reveal helper and sticky CTA.

## Phase 1 — Build the page

- Recreate the design as components (Header, Hero, Problem, Days, EmailPreview, FAQ,
  FinalCta, Footer). EmailPreview ("03 / WHAT DAY 1 LOOKS LIKE") replaces the Instructor
  section: an HTML/CSS mockup of the Day 1 email, copy shared with the real email.
- `next/font` for the three fonts, `next/image` with explicit sizes.
- Hero media: silent looping clip (`/media/hero-loop.mp4`, `preload="none"`, poster
  `/media/poster.webp`) in the 4:5 box. Plays only while in view; never under reduced motion.
  The poster is the LCP element. Label: "5 DAYS · 10 MIN A DAY".
- Simple one-shot motion (CSS + a tiny IntersectionObserver helper), opacity/transform/color
  only, fully disabled under prefers-reduced-motion.
- Sticky bottom CTA on mobile (< 768px) that scrolls to the form; hide it while the
  hero form is visible (IntersectionObserver).
- FAQ with native `<details>`.
- One H1, labelled inputs, visible focus states, 44px touch targets, 4.5:1 contrast.
- Meta title/description, Open Graph + Twitter image (1200x630), favicon, canonical.

## Phase 2 — Form → n8n

- Form: email required, honeypot field. Validate client + server with zod.
- `POST /api/lead` (route handler) forwards JSON to `N8N_WEBHOOK_URL` with: email,
  variant, utm_source, utm_medium, utm_campaign, utm_content, utm_term, referrer,
  landing_url, timestamp.
- n8n runs on Azure Container Apps and may cold-start: use a 3s timeout; if n8n is
  slow, still return success to the user and log the failure (do not block the
  redirect). Never put the email in a URL.
- Capture UTMs on first visit and keep them in sessionStorage.
- On success: redirect to `/thank-you`. On validation error: inline message.

n8n flow (built separately): Webhook (POST, production URL) → Google Sheets
"append row" → Gmail/SMTP send Day 1 email.

## Phase 3 — Tracking

- Google Tag Manager via `NEXT_PUBLIC_GTM_ID` (next/script, afterInteractive).
- Typed helper `track(event, params)` that pushes to `window.dataLayer`.
- Events:
  - `cta_click` {location: header | hero | final | sticky}
  - `form_start` (first focus on email)
  - `lead_submit` {variant}
  - `scroll_depth` {percent: 25 | 50 | 75 | 90}, once each
  - `/thank-you`: `generate_lead` once per session
  - Every event includes `variant`.
- Write `TRACKING.md`: how to set up in GTM the GA4 config tag, GA4 event tags for
  each event, and Meta Pixel (PageView on all pages, Lead on generate_lead), plus how
  to verify with GTM Preview and Meta Pixel Helper.

## Phase 4 — A/B test

- Test: hero headline.
  - A: "Crypto," / "WITHOUT THE HYPE."
  - B: "Learn crypto" / "IN 5 CALM DAYS."
- Middleware assigns a or b 50/50, stores it in a cookie for 30 days. Choose the
  approach that keeps the page static and fast (e.g. rewrite to `/a` and `/b`
  pre-rendered pages) and explain the choice in README.
- `?v=a` / `?v=b` forces a variant for QA.
- Variant goes to dataLayer on load and into the lead payload.

## Phase 5 — QA and polish

- Production build, Lighthouse mobile ≥ 95 in all four categories.
- Test at 360, 390, 768, 1280, 1440 widths.
- Every dataLayer event fires exactly once when expected.
- Form handles slow network, errors and double submit.
- README: what it is, stack, how A/B works, how tracking works, env vars,
  Lighthouse scores, and "Built with Claude Code" + time spent.

## Env vars

```
N8N_WEBHOOK_URL=
NEXT_PUBLIC_GTM_ID=
NEXT_PUBLIC_SITE_URL=
```
