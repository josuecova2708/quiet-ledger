# Quiet Ledger

Landing page for a free 5-day crypto email course. **Concept project:** the brand is
fictional, and there are no testimonials, student numbers or invented people.

It shows a complete direct-response funnel: a static, fast page, an email form wired to n8n,
GTM tracking (GA4 + Meta Pixel), and an A/B test on the hero headline.

Stack: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, deployed on Vercel.

## Run it

```
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
```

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

## More

- `TRACKING.md`: event contract and GTM / GA4 / Meta Pixel setup.
- `docs/BRIEF.md`: the brief. `docs/design-reference.html`: the approved design.
