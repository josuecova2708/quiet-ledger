# Quiet Ledger

**Live:** https://quiet-ledger-ten.vercel.app

Landing page for a free 5-day crypto email course. **Concept project:** the brand is
fictional, and there are no testimonials, student numbers or invented people.

It is a complete direct-response funnel:

- **Page:** static and fast. Mobile first, with a sticky CTA on phones.
- **Form → n8n:** the email goes to an n8n webhook, which sends the Day 1 email.
- **Tracking:** GTM with GA4 and Meta Pixel.
- **A/B test:** two hero headlines, with no flicker and no loss of static rendering.

**In short:** an AI-assisted build (Claude Code) went from campaign concept to live, tested
page in two working days:

- **Conversion structure:** one CTA, repeated in the header, hero, final section and a sticky
  bar on phones.
- **Speed:** 100 on Lighthouse mobile for the page itself.
- **A/B test:** running, with 30-day sticky assignment.
- **Tracking:** GA4 and Meta Pixel with deduplicated events.
- **Form:** wired to an n8n automation that sends the first email.

## Stack

- **Next.js 16** (App Router). Every page is prerendered; the only server code is
  `POST /api/lead` and the A/B proxy.
- **TypeScript** and **Tailwind CSS v4**. Design tokens are in `src/app/globals.css`.
- **zod** (`zod/mini`): one schema validates the email in the browser and on the server.
- **Vercel** for hosting. **n8n** for the email automation. **GTM** for GA4 and Meta Pixel.
- No UI or animation libraries. Motion is CSS, plus one tiny IntersectionObserver helper.

All copy is in `src/content.ts`. The Day 1 email is defined once there and feeds both the
on-page preview and the real email (`npm run email` writes `emails/day-1.html` and `.txt`).

## Run it

```
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
npm run lint
npm run email                # Day 1 email for n8n; needs NEXT_PUBLIC_SITE_URL = public https URL
npm run og                   # regenerate the OG / Twitter / Apple icon images
```

## Environment variables

| Variable | Where it is used | Notes |
|---|---|---|
| `N8N_WEBHOOK_URL` | Server only (`/api/lead`) | n8n production webhook (POST). Never sent to the browser. |
| `N8N_WEBHOOK_SECRET` | Server only | Optional. Sent as the `x-webhook-secret` header; check it in n8n with Header Auth. |
| `NEXT_PUBLIC_GTM_ID` | Browser | `GTM-XXXXXXX`. Baked in at build time: **redeploy after changing it.** Without it, no tags load. |
| `NEXT_PUBLIC_SITE_URL` | Build | Public URL, no trailing slash. Used for canonical and OG URLs and absolute image URLs in the email. |

## The form → n8n

1. The browser validates the email, then sends it to `POST /api/lead` with the variant and
   first-touch attribution: UTMs, referrer and landing URL.
2. The route checks it again and forwards a fixed set of fields to n8n, with a server
   timestamp.
3. On success the browser does a full page load to `/thank-you`.

Some details:

- **The visitor never waits more than 3 seconds.** If n8n is slow (a cold start), the visitor
  is answered right away and delivery finishes in the background.
- **Retries:** one retry on a network error or a 5xx from n8n. No retry on a timeout or a 4xx,
  so nobody gets the Day 1 email twice.
- **Double submit:** blocked twice over, by a synchronous lock and a disabled button. Three
  rapid taps send one request.
- **Errors** appear inline (`role="alert"`). The button keeps its width while showing
  "SENDING…".
- **Spam and abuse:**
  - a hidden honeypot field;
  - cross-origin requests rejected (403);
  - JSON only (415);
  - bodies over 8 KB rejected (413).
- **Privacy:** the email is only ever in the request body, never in a URL. Server logs record
  outcomes but never the email.

## Tracking

The site never talks to GA4 or Meta directly. It pushes typed events to `window.dataLayer`, and
GTM sends them on. The full contract and the GTM setup are in [`TRACKING.md`](TRACKING.md).

| Event | When | Fires |
|---|---|---|
| `cta_click` (`location`: header / hero / final / sticky) | A CTA is clicked | Each click; taps while a submit is in progress are ignored |
| `form_start` | The email field first gets focus | Once per page view |
| `lead_submit` | The server accepted the email | Once per sign-up |
| `scroll_depth` (`percent`: 25 / 50 / 75 / 90) | That share of the page is reached | Each mark once per page view |
| `generate_lead` | `/thank-you` after a sign-up in this session | Once per session (GA4 key event, Meta `Lead`) |

- **`variant` on everything.** It is pushed before GTM loads and added to every event.
- **No stale parameters.** Each push resets other events' parameters, so values never leak
  between events in GTM.
- **No lost conversions.** `lead_submit` waits for GTM's callback (1.2s max) before the
  redirect.
- **No fake conversions.** `generate_lead` won't fire on a refresh or on a direct visit to
  `/thank-you`.
- **Full page loads only.** Internal links and the redirect do full page loads, so the "All
  Pages" tags (Meta PageView) fire on every page.

**Checked on the live site with the real container:**

- each event fired once, with `variant`, in the expected order;
- the conversion path (form → `lead_submit` → `/thank-you` → `generate_lead` + Meta `Lead`)
  worked with no duplicates, and a refresh sent no second conversion;
- for the conversion test, `/api/lead` was stubbed and the GA4 and Meta hits were blocked
  before leaving the browser, so no test conversion was recorded.

## A/B test (hero headline)

| Variant | Headline |
|---|---|
| A (control) | "Crypto," / "WITHOUT THE HYPE." |
| B | "Learn crypto" / "IN 5 CALM DAYS." |

### How it works

1. `src/proxy.ts` runs on every request for `/`. (Next.js 16 renamed `middleware.ts` to
   `proxy.ts`; it works the same way.)
2. It picks the variant in this order:
   - `?v=a` or `?v=b` in the URL (for QA);
   - the `ql_variant` cookie, if the visitor has been here before;
   - otherwise a 50/50 random pick.
3. It **rewrites** `/` to `/a` or `/b`. Those are two ordinary pages, both prerendered at build
   time. The address bar still shows `/`.
4. It sets the `ql_variant` cookie for 30 days, so a returning visitor sees the same headline.
   A forced `?v=` is stored the same way, so QA can click around and stay on one variant.

The variant then travels with the visitor:

- **dataLayer:** each variant page pushes `{ variant }` inline, before GTM loads, so every tag
  (page views included) can read it. Every custom event also carries `variant`.
- **Lead payload:** the form sends `variant` with the email to `/api/lead`, which forwards it
  to n8n.
- **Thank-you page:** `generate_lead` reuses the session's variant.

### Why this approach

The brief asked for the variant choice to keep the page static and fast. The options were:

| Approach | Problem |
|---|---|
| Swap the headline in the browser with JS | The visitor sees A, then it flips to B (flicker). It also moves the headline after first paint, which hurts CLS and LCP. |
| Render `/` on the server per request, reading the cookie | The page is no longer static: every visit waits for a server render. |
| **Proxy rewrite to prerendered `/a` and `/b`** (chosen) | Both pages are plain static HTML served from cache. The only per-request work is a tiny cookie check before the cache. No flicker, no client JS for the test. |

Some details:

- The `/` response carries `Cache-Control: private, no-cache`. Its HTML depends on the cookie,
  so a shared cache must never store one variant and serve it to everyone. On Vercel the rewrite
  happens before the CDN cache, so `/a` and `/b` are still served from the edge cache.
- Direct visits to `/a` or `/b` get a temporary redirect (307) to `/?v=a` or `/?v=b`. That keeps
  one public URL, and the canonical tag on both variants points to `/`.
- The cookie is `HttpOnly`. No script needs it, because each page already knows its own variant.
- `src/app/page.tsx` is only a safety net: if the proxy were ever skipped, `/` would show the
  control (A) instead of a 404.

### QA

- `/?v=a` or `/?v=b` shows that variant and keeps it for 30 days.
- To get a fresh random pick, delete the `ql_variant` cookie.
- In GTM Preview, the first dataLayer message on the page is `{ variant: "a" | "b" }`.

### Reading the result

In GA4, break `generate_lead` (the key event) down by the `variant` custom dimension. Compare
it with page views of `/` split the same way. See `TRACKING.md` for the setup.

## Lighthouse

Mobile, Lighthouse 13.9.1, measured on the live URL. Three runs for the first row and two for
the second; ranges cover every run.

| | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Live, with GTM + GA4 + Meta Pixel | 95–96 | 100 | **77** | 100 | 1.2–1.3 s | 0 | 210–250 ms |
| Live, tags blocked (the page alone) | 100 | 100 | 100 | 100 | 1.0 s | 0 | 30 ms |

**The page alone scores 100 in every category.** Everything lost comes from the marketing tags:

- **Best Practices 77 is Meta's third-party `fr` cookie.** Facebook's server sets it when the
  Pixel reports a PageView, and Lighthouse flags third-party cookies. It is the only failing
  check, and no Pixel setting removes it. I kept the browser Pixel on purpose: it powers
  PageView audiences and Meta's ad optimisation, which matter more to a paid funnel than this
  score. See "Next steps" for the production setup.
- **TBT 30 → ~230 ms:** script from gtag.js, Meta's `fbevents.js` and its config, and
  gtm.js. Performance still stays at 95 or above. Turning off Meta's automatic events (see
  `TRACKING.md`) removes part of it.

`/thank-you` is `noindex` by design, so its SEO score is lower there. Lighthouse runs on a busy
laptop are noisy: check `environment.benchmarkIndex` in the JSON report (about 3300 is
normal here).

## QA

- **Widths:** 360, 390, 768, 1280 and 1440, both variants, on the live site. Results:
  - no horizontal overflow;
  - the header stays on one row (its CTA is hidden below 640px, where the sticky CTA covers
    it);
  - the hero is two columns from 900px and stacks below that, with the media capped at 420px.
- **Accessibility:**
  - one `<h1>`, labelled inputs, visible focus outlines;
  - touch targets of at least 44px and contrast of at least 4.5:1;
  - reduced motion and no-JS both show the final state.
- **Form:** invalid email, slow n8n, offline then retry, and triple-tap double submit, all
  tested against a mock n8n.
- **Events:** see "Tracking" above.

## Built with Claude Code

Designed and built with [Claude Code](https://claude.com/claude-code) as an AI-assisted build.
I set the brief, approved the design and made the product decisions. Claude Code wrote the
code, ran the builds, Lighthouse and headless-browser tests, and wrote the docs.

**Time spent:** two working days, from an empty repo (first commit Dec 19) to the live site
with the n8n form, GTM tracking and the A/B test (Dec 21). The git history shows the steps.

## Next steps

What I would do before putting ad spend behind this page:

1. **Pixel + Conversions API, deduplicated.**
   - Keep the browser Pixel, and also send `Lead` server-side from n8n through Meta's
     Conversions API.
   - Both carry the same `event_id`, so Meta counts each sign-up once.
   - Conversions get through ad blockers, Safari's tracking limits and blocked third-party
     cookies.
2. **Consent banner and Google Consent Mode v2 for EU/UK traffic.**
   - Before consent, Meta and the GA4 cookies stay off. GA4 sends cookieless pings, and Google
     models the gap.
   - Visitors from elsewhere keep today's setup.
3. **Run the headline test to a decision.**
   - Set the sample size up front, and judge on `generate_lead` per `/` view, split by variant.
   - Then test the next lever: hero media versus no media on mobile, or the CTA copy.

## More

- `TRACKING.md`: event contract and GTM / GA4 / Meta Pixel setup.
- `docs/BRIEF.md`: the brief. `docs/design-reference.html`: the approved design.
