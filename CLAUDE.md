@AGENTS.md

# Quiet Ledger — project guide

Landing page for a fictional free 5-day crypto **email course**. It is a portfolio piece for a
"Landing Page Builder (AI-assisted)" role at a direct-response fintech/crypto-education company.
It has to show: a fast AI-assisted build, conversion structure, mobile quality, tracking/pixels,
A/B testing and a form wired to downstream tools.

Full brief: `docs/BRIEF.md`. Approved design (static, variant A): `docs/design-reference.html`.

## Hard content rules

- **Concept project, fictional brand.** No fake testimonials, student counts, return figures or
  invented people. The instructor stays a clearly marked placeholder until a real one exists.
- The footer always keeps the "Not financial advice" disclaimer.
- **All copy lives in `src/content.ts`.** Components never hard-code user-facing text.

## Design rules

- Match `docs/design-reference.html` closely: colors, fonts, spacing, section order, copy.
- Near-black background `#0A0A0B` with a 22px dot grid (`#1C1C1E` dots). This dot grid is the
  only gradient allowed because it is in the approved design. Use no other gradients.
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
  | `panel` | `#17171A` | photo placeholder |
  | `line` / `line-2` / `line-3` | `#232325` / `#2A2A2C` / `#3A3936` | section / row / control borders |
  | `fg` | `#EDEBE6` | primary text |
  | `fg-2` | `#C9C6BF` | body copy |
  | `muted` | `#A8A59E` | eyebrows, secondary copy |
  | `faint` | `#8E8B85` | footer, microcopy |
  | `hint` | `#84827C` | placeholders (lightened from the design's `#7C7A75` to pass 4.5:1) |
  | `accent` / `accent-hover` | `#F2B544` / `#FFC85E` | CTAs, highlights |

- Layout: max width 1280px content + 32px side padding (Tailwind `max-w-[1344px]`, FAQ `max-w-[1024px]`; the reference uses content-box), section eyebrows are
  `NN / TITLE` in 12px mono with 2px tracking.
- Section order: Header → Hero (form + video) → 01 Problem → 02 Days → 03 Instructor →
  04 FAQ → Final CTA → Footer. Mobile also gets a sticky CTA.

## Accessibility and performance bar

- One `<h1>` (hero). Labelled inputs. Visible focus states (2px accent outline, 2px offset).
- Touch targets ≥ 44px. Text contrast ≥ 4.5:1.
- Static rendering. Client JS only for: lead form, video facade, FAQ, sticky CTA (plus
  tracking/A-B later).
- `next/image` with explicit sizes. The video iframe loads only after a click.
- Target: Lighthouse mobile ≥ 95 in all four categories.

## Stack

Next.js 16 (App Router, `cacheComponents` on) + TypeScript + Tailwind v4, deployed on Vercel.
Routes: `/`, `/thank-you`, `/privacy`, `/terms`.

Env vars: `N8N_WEBHOOK_URL`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_SITE_URL`.

## Phases (see brief for detail)

1. **Build the page.** Components, fonts, video facade, sticky mobile CTA, native `<details>`
   FAQ, metadata/OG/favicon/canonical. *(done)*
2. **Form → n8n.** zod validation (client + server), honeypot, `POST /api/lead` → `N8N_WEBHOOK_URL`
   with a 3s timeout. Never block the redirect and never put the email in a URL. UTMs are kept
   in sessionStorage. On success, redirect to `/thank-you`.
3. **Tracking.** GTM, a typed `track()` helper that pushes to `dataLayer`, and the events
   `cta_click`, `form_start`, `lead_submit`, `video_play`, `scroll_depth` and `generate_lead`.
   Every event includes `variant`. Write `TRACKING.md`.
4. **A/B test** on the hero headline. Middleware assigns a cookie (30 days) and rewrites to
   pre-rendered `/a` and `/b`. `?v=` forces a variant.
5. **QA and polish.** Lighthouse, widths 360/390/768/1280/1440, event dedupe, form edge cases,
   README.

## Commands

```
npm run dev     # http://localhost:3000
npm run build   # production build (check that / stays static)
npm run lint
npm run og      # regenerate the OG/Twitter PNGs and apple icon (scripts/og.mjs)
```
