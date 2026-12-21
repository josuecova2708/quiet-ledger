@AGENTS.md

# Quiet Ledger — project guide

Landing page for a fictional free 5-day crypto **email course**. It is a portfolio piece for a
"Landing Page Builder (AI-assisted)" role at a direct-response fintech/crypto-education company.
It has to show: a fast AI-assisted build, conversion structure, mobile quality, tracking/pixels,
A/B testing and a form wired to downstream tools.

Full brief: `docs/BRIEF.md`. Approved design (static, variant A): `docs/design-reference.html`.

## Hard content rules

- **Concept project, fictional brand.** No fake testimonials, student counts, return figures or
  invented people. There is no instructor section; do not add one with an invented person.
- Course copy (incl. the Day 1 email) is plain English, no hype, never financial advice.
- The footer always keeps the "Not financial advice" disclaimer.
- **All copy lives in `src/content.ts`.** Components never hard-code user-facing text.
- The Day 1 email (`dayOneEmail`) is the single source for both the on-page preview and the
  real email: `dayOneEmailText()` / `dayOneEmailHtml(siteUrl)`; `npm run email` writes
  `emails/day-1.{html,txt}` for n8n. Email images stay JPG/PNG (no WebP in email clients).

## Design rules

- Match `docs/design-reference.html` closely: colors, fonts, spacing, section order, copy.
- Near-black background `#0A0A0B` with a 22px dot grid (`#1C1C1E` dots). This dot grid is the
  only gradient allowed because it is in the approved design. The one other exception is the
  transparency mask that fades out the email preview's cut-off paragraph. No color gradients.
- **One accent: `#F2B544`.** Use it only for CTAs and small highlights (labels, day numbers,
  FAQ "+", final "THEN DECIDE."). CTA hover is `#FFC85E`.
- No gradients, no purple, no emoji, no drop shadows, no rounded corners. Borders are 1px hairlines.
- Fonts (via `next/font`): **Inter Tight** (headings/body, 400/500/700/800), **JetBrains Mono**
  (eyebrows, body copy, buttons, inputs), **Silkscreen** (pixel display: wordmark, second
  headline line, labels).
- Tokens are in `src/app/globals.css` under `@theme`:

  | Token | Hex | Use |
  |---|---|---|
  | `ink` | `#0A0A0B` | page background, text on accent |
  | `surface` | `#0E0E0F` | alternating section background |
  | `field` | `#121213` | input and video background |
  | `panel` | `#17171A` | spare panel background |
  | `line` / `line-2` / `line-3` | `#232325` / `#2A2A2C` / `#3A3936` | section / row / control borders |
  | `fg` | `#EDEBE6` | primary text |
  | `fg-2` | `#C9C6BF` | body copy |
  | `muted` | `#A8A59E` | eyebrows, secondary copy |
  | `faint` | `#8E8B85` | footer, microcopy |
  | `hint` | `#84827C` | placeholders (lightened from the design's `#7C7A75` to pass 4.5:1) |
  | `accent` / `accent-hover` | `#F2B544` / `#FFC85E` | CTAs, highlights |

- Layout: max width 1280px content + 32px side padding (Tailwind `max-w-[1344px]`, FAQ `max-w-[1024px]`; the reference uses content-box), section eyebrows are
  `NN / TITLE` in 12px mono with 2px tracking.
- Hero is two columns from 900px (no wrap; columns shrink). Below that it stacks: form first,
  media capped at 420px and centred. The header CTA is hidden below 640px (sticky CTA covers it).
- Section order: Header → Hero (form + looping media) → 01 Problem → 02 Days →
  03 Email preview ("What Day 1 looks like") → 04 FAQ → Final CTA → Footer. Mobile also gets a
  sticky CTA.

## Motion rules

- CSS only plus the one-shot `RevealObserver` (sets `data-revealed` on `[data-reveal]` elements).
  No animation libraries.
- Animate only opacity, transform and colors. Never anything that causes layout shift.
- Every animation runs once. Under `prefers-reduced-motion: reduce` nothing animates and every
  element is in its final state. "Before" states apply only under `html[data-js]` (set by an
  inline script in the layout), so the page is fully visible without JS.
- Current motion: hero pixel line is fully visible at first paint and only an amber `_` cursor after it
  blinks three times (1.6s) then goes out (per-letter typing stalled behind hydration on slow
  phones, so it was dropped);
  Days rows fade/slide up 12px with the label turning amber (staggered); Problem labels glitch
  once; email-preview squares fill amber one by one.
- Hero media: a silent `<video>` loop (`/media/hero-loop.mp4`) over the poster `<img>`
  (`/media/poster.webp`, preloaded, the LCP element). The video plays only while on screen, after
  window load, and never under reduced motion or Save-Data. It stays transparent until playing.

## Accessibility and performance bar

- One `<h1>` (hero). Labelled inputs. Visible focus states (2px accent outline, 2px offset).
- Touch targets ≥ 44px. Text contrast ≥ 4.5:1.
- Static rendering. Client JS only for: lead form, hero media, reveal helper, sticky CTA (plus
  tracking/A-B later). The FAQ is native `<details>` with no JS.
- `next/image` with explicit sizes. The hero clip uses `preload="none"`.
- Target: Lighthouse mobile ≥ 95 in all four categories.

## Stack

Next.js 16 (App Router, `cacheComponents` on) + TypeScript + Tailwind v4, deployed on Vercel.
Routes: `/` (rewritten by `src/proxy.ts` to the prerendered `/a` or `/b`), `/thank-you`,
`/privacy`, `/terms`. `src/app/page.tsx` is a variant-A safety net only.

Env vars (see `.env.example`): `N8N_WEBHOOK_URL`, optional `N8N_WEBHOOK_SECRET`,
`NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_SITE_URL`.

## Lead pipeline

- `src/lib/lead.ts`: one zod schema (`zod/mini`, to keep the browser bundle small) used by the form
  and by `POST /api/lead`. Attribution fields never fail validation; bad values become `""`.
- `src/lib/attribution.ts`: first-touch UTMs, referrer and landing URL, stored in
  sessionStorage key `ql_attribution`. Any `*mail*` query param is stripped from `landing_url`.
- `src/app/api/lead/route.ts` forwards exactly: email, variant, utm_source, utm_medium,
  utm_campaign, utm_content, utm_term, referrer, landing_url, timestamp (server ISO time).
  - The visitor waits at most 3s. If n8n is slower (cold start), the response is sent and delivery
    continues in the background via `after()` (25s per attempt, `maxDuration = 60`).
  - One retry on network error or 5xx; never on timeout or 4xx (avoids a duplicate Day 1 email).
  - A valid email always gets `{ ok: true }`; failures are logged as one JSON line
    (`lead_forwarded`, `lead_forward_deferred`, `lead_forward_failed`, `lead_forward_skipped`,
    `lead_honeypot`). Logs never contain the email.
  - Honeypot field `ql_extra`: filled → fake success, not forwarded. Cross-origin → 403,
    non-JSON → 415, body > 8 KB → 413.
- The email is only ever in the JSON body, never in a URL. `/thank-you` is static and `noindex`
  (so Lighthouse SEO is 63 there by design).
- The form guards against double submit (ref lock + disabled button), keeps a fixed button width
  while showing "SENDING…", and shows inline errors (`role="alert"`, `aria-invalid`).

## Tracking

- `src/lib/tracking.ts`: typed `track(event, params)` → `window.dataLayer`. It adds `variant` to
  every event and resets other events' params to `undefined`, so GTM never sees stale values.
  `trackThen()` waits for GTM's `eventCallback` (1.2s max) before leaving the page.
- Events: `cta_click {location}` (header, hero, final, sticky; the hero one is skipped while a
  submit is in flight), `form_start` (first focus, once
  per page view), `lead_submit` (server accepted), `scroll_depth {percent}` (25/50/75/90, once
  each, scroll only), `generate_lead` (`/thank-you`, once per session, only after a sign-up in
  this session). There is no video event.
- `<DataLayerInit variant?>` is an inline script that pushes `{ variant }` before GTM loads. Put
  it on every page; only landing pages pass a variant.
- GTM is loaded with `next/script` (afterInteractive) from `NEXT_PUBLIC_GTM_ID`, which is inlined
  at build time, so redeploy after changing it.
- **Full page loads only.** Internal links are plain `<a>`, and the success redirect uses
  `window.location.assign`, so GTM "All Pages" tags (Meta PageView) fire on every page. The
  lint disables on those lines are deliberate.
- Lighthouse runs on this laptop vary with machine load. Check `environment.benchmarkIndex`
  in the JSON: about 3300 is normal, and below about 1500 the scores aren't comparable.
  Run `npx lighthouse@13.9.1` (pinned): a bare `npx lighthouse` may pick up 12.x, whose LCP model
  reports ~3.0s for the same page.

## A/B test

- Hero headline only (`hero.headline.a|b` in content.ts). The whole page is
  `<LandingPage variant>` (`src/components/LandingPage.tsx`), rendered by `src/app/a` and
  `src/app/b`; anything variant-specific goes through that prop, never through cookies or JS.
- `src/proxy.ts` (Next 16's renamed middleware; matcher `/`, `/a`, `/b`): `?v=a|b` → cookie
  `ql_variant` → 50/50 pick (`src/lib/ab.ts`). Rewrites `/` to `/a` or `/b`, sets the cookie
  (30 days, HttpOnly, also for a forced `?v=`) and `Cache-Control: private, no-cache`. Direct
  `/a` or `/b` → 307 to `/?v=…`. Canonical stays `/`.
- The variant reaches the dataLayer via `<DataLayerInit variant>` and the lead payload via
  `<LeadForm variant>`.

## Phases (see brief for detail)

1. **Build the page.** Components, fonts, hero media loop, email preview, motion, sticky mobile
   CTA, native `<details>` FAQ, metadata/OG/favicon/canonical. *(done)*
2. **Form → n8n.** *(done)* See "Lead pipeline" above.
3. **Tracking.** *(done)* See "Tracking" above and `TRACKING.md`.
4. **A/B test.** *(done)* See "A/B test" above and the README.
5. **QA and polish.** *(done)* Measured live with the real tags (README → Lighthouse). The page
   alone is 100×4. With tags: Performance 95–96, Best Practices 77 from Meta's `fr` third-party
   cookie. **Decision (owner): keep the browser Pixel and accept the 77.** Don't consent-gate
   or remove the Pixel to raise the score. The README's "Next steps" covers the production path
   (Pixel + CAPI deduplicated by `event_id`, Consent Mode for EU).

## Commands

```
npm run dev     # http://localhost:3000
npm run build   # production build (check that / stays static)
npm run lint
npm run og      # regenerate OG/Twitter PNGs (over public/media/og-base.webp) + apple icon
npm run email   # write emails/day-1.html + .txt; fails unless NEXT_PUBLIC_SITE_URL is public https
```

Hero clip encoding (ffmpeg). The source is kept unserved in `assets/originals/` (720×1280); the
served file is a centre 4:5 crop, no audio, ~316 KB:

```
ffmpeg -i assets/originals/hero-loop-original.mp4 -vf "crop=720:900:0:190" -an \
  -c:v libx264 -preset veryslow -tune animation -crf 26 -profile:v high -pix_fmt yuv420p \
  -movflags +faststart public/media/hero-loop.mp4
```
