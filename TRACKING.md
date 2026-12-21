# Tracking setup (GTM → GA4 + Meta Pixel)

The site only pushes events to `window.dataLayer`. Everything else (GA4, Meta Pixel) is
configured in Google Tag Manager, so tags can change without a deploy.

## 1. What the site sends

The container loads from `NEXT_PUBLIC_GTM_ID` (`next/script`, `afterInteractive`). The value is
baked in at build time, so **redeploy after setting or changing it** in Vercel.

On every page load, **before GTM loads**, an inline script pushes the visitor's headline variant:

```js
{ variant: "a" }          // "a" or "b", kept for the whole session
```

The variant comes from the A/B test (`src/proxy.ts`, see the README): the landing page is the
prerendered `/a` or `/b`, so it is in the HTML. `/thank-you` and the legal pages reuse the one
stored for the session.

Then these events:

| Event | Parameters | Fires when | How often |
|---|---|---|---|
| `cta_click` | `location`: `header` \| `hero` \| `final` \| `sticky`, `variant` | A CTA is clicked (hero = the form's submit button, including Enter in the field) | Every click |
| `form_start` | `variant` | The email field gets focus for the first time | Once per page view |
| `lead_submit` | `variant` | The server accepted the email (just before the redirect) | Once per sign-up |
| `scroll_depth` | `percent`: `25` \| `50` \| `75` \| `90`, `variant` | Bottom of the viewport passes that share of the page | Each mark once per page view |
| `generate_lead` | `variant` | `/thank-you` loads after a sign-up in this session | Once per session |

Details that matter when you build tags:

- **Every event includes `variant`.**
- **No stale values:** each push resets the other events' parameters to `undefined`. A
  `cta_click` never carries a `percent` left over from an earlier `scroll_depth`.
- **Every page is a full page load**, with no client-side routing. "All Pages" triggers fire on
  `/`, `/thank-you`, `/privacy` and `/terms`, so you don't need virtual page views.
- **`lead_submit` waits for GTM before redirecting.** It uses `eventCallback`, giving tags up to
  1.2 s to fire. If GTM is blocked, the redirect is immediate.
- **`generate_lead` counts real sign-ups only.** It needs a sign-up in the same browser session.
  Direct visits, bookmarks and refreshes of `/thank-you` don't fire it.

## 2. Before you start

- A GTM **web** container (ID `GTM-XXXXXXX`) → set `NEXT_PUBLIC_GTM_ID` in Vercel and redeploy.
- A GA4 property with a **web data stream** → note the Measurement ID `G-XXXXXXXXXX`.
- A Meta Pixel → note the Pixel ID.
- In GA4 → Admin → Data streams → your stream → **Enhanced measurement** → gear icon. Turn off:
  - **Scrolls**: the site sends its own `scroll_depth`, and GA4's automatic 90% `scroll` would
    double-count.
  - **Form interactions**: GA4 would send its own `form_start` / `form_submit` with the same
    name as ours.

  Keep **Page views** on.

## 3. GTM variables

Variables → User-Defined Variables → New → **Data Layer Variable** (version 2):

| Name | Data Layer Variable Name |
|---|---|
| `DLV - variant` | `variant` |
| `DLV - location` | `location` |
| `DLV - percent` | `percent` |

Also enable the built-in variable **Event** (Variables → Configure).

## 4. GTM triggers

Triggers → New → **Custom Event**, one per event, each with the event name typed exactly and
"All Custom Events":

| Trigger name | Event name |
|---|---|
| `CE - cta_click` | `cta_click` |
| `CE - form_start` | `form_start` |
| `CE - lead_submit` | `lead_submit` |
| `CE - scroll_depth` | `scroll_depth` |
| `CE - generate_lead` | `generate_lead` |

Use the built-in **Initialization - All Pages** and **All Pages** triggers for the base tags.

## 5. GA4 tags

### Google tag (the GA4 "configuration" tag)

In current GTM the old "GA4 Configuration" tag is called **Google tag**.

- Tag type: **Google tag**. Tag ID: `G-XXXXXXXXXX`.
- Configuration settings → Configuration parameter: `variant` = `{{DLV - variant}}`.
  This adds the variant to the automatic `page_view` too. It works because the site pushes
  `variant` before GTM starts.
  **Check it:** in GA4 DebugView, `page_view` must show `variant`. Without it you can't
  split page views (the A/B denominator) by variant.
- Trigger: **Initialization - All Pages**.

### GA4 event tags (one per event)

Tag type: **Google Analytics: GA4 Event**, Measurement ID `G-XXXXXXXXXX`:

| Tag name | Event name | Event parameters | Trigger |
|---|---|---|---|
| `GA4 - cta_click` | `cta_click` | `location` = `{{DLV - location}}`, `variant` = `{{DLV - variant}}` | `CE - cta_click` |
| `GA4 - form_start` | `form_start` | `variant` = `{{DLV - variant}}` | `CE - form_start` |
| `GA4 - lead_submit` | `lead_submit` | `variant` = `{{DLV - variant}}` | `CE - lead_submit` |
| `GA4 - scroll_depth` | `scroll_depth` | `percent` = `{{DLV - percent}}`, `variant` = `{{DLV - variant}}` | `CE - scroll_depth` |
| `GA4 - generate_lead` | `generate_lead` | `variant` = `{{DLV - variant}}` | `CE - generate_lead` |

(You can use one tag instead: Event name `{{Event}}`, all three parameters, and a single Custom
Event trigger with regex `^(cta_click|form_start|lead_submit|scroll_depth|generate_lead)$`.
Separate tags are easier to read in Tag Assistant.)

### In GA4

- Admin → **Custom definitions** → create **event-scoped** custom dimensions for `variant`,
  `location` and `percent`. Without them, the values are collected but not available in reports.
- Admin → **Key events** → mark `generate_lead` as a key event (the conversion). It is the
  confirmed one: the server accepted the email and the thank-you page loaded.

## 6. Meta Pixel tags

### Base code + PageView (every page)

- Tag type: **Custom HTML**, with Meta's base code (replace `PIXEL_ID`):

  ```html
  <script>
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('set', 'autoConfig', false, 'PIXEL_ID');
  fbq('init', 'PIXEL_ID');
  fbq('track', 'PageView');
  </script>
  ```
- The `autoConfig` line turns off Meta's **automatic events**. Without it, Meta sends its own
  `SubscribedButtonClick` on every CTA tap (seen on the live site) and runs more script on load.
  Our own events already cover clicks. Put it before `init`. Alternatively, turn off
  "Track events automatically without code" in Events Manager → Pixel → Settings.
- Advanced settings → Tag firing options: **Once per page**. This stops tag sequencing below
  from sending a second PageView.
- Trigger: **All Pages**.

### Lead (on generate_lead)

- Tag type: **Custom HTML**:

  ```html
  <script>
  fbq('track', 'Lead', { variant: {{DLV - variant}} });
  </script>
  ```
  GTM writes `{{DLV - variant}}` into this script as a quoted string.
- Advanced settings → Tag sequencing → "Fire a tag before Lead fires": the **base code** tag,
  with "Don't fire Lead if the setup tag fails". This guarantees `fbq` exists.
- Trigger: `CE - generate_lead`.

Fire Lead on `generate_lead`, not `lead_submit`. `generate_lead` fires on a fresh page, so Meta's
request isn't cut off by the redirect.

Then **Submit → Publish** the container.

## 7. Verify

### GTM Preview (Tag Assistant)

1. In GTM click **Preview**, enter the site URL, and connect.
2. On load, the left column should show a **Message** containing `{variant: "a"}` *before*
   **Container Loaded / Initialization**. Then:
   - The Google tag fired on Initialization.
   - Meta base + PageView fired on Container Loaded.
3. Do each action and check that its event appears once, with the right tag fired once:
   - Click the header CTA → `cta_click`. In the Variables tab: `location = header`, `percent = undefined`.
   - Focus the email field twice → a single `form_start`.
   - Scroll to the bottom, then up and down again → `scroll_depth` 25, 50, 75 and 90, each
     once.
   - On a phone-width window, scroll past the form and tap the sticky bar →
     `cta_click {location: sticky}`.
   - Submit a test email → `cta_click {hero}`, then `lead_submit`, then the browser goes to
     `/thank-you`.
   - On `/thank-you`: `{variant}` message, Initialization, PageView, then `generate_lead` with
     **GA4 - generate_lead** and **Meta Pixel - Lead** fired.
   - Refresh `/thank-you` → no second `generate_lead`.
4. **GA4 → Admin → DebugView** shows the same events with their parameters. Tag Assistant turns
   on debug mode automatically.

### Meta Pixel Helper (Chrome extension)

- On every page: one **PageView** and no "multiple pixels" or "duplicate" warnings.
- After a test sign-up on `/thank-you`: **Lead** with `variant`.
- Meta Events Manager → your Pixel → **Test events** shows them live as well.

### Without GTM (quick check in DevTools)

```js
dataLayer.filter(e => e.event && !e.event.startsWith("gtm."))
```

## 8. Notes

- **Consent:** this project has no consent banner. For EU/UK traffic, add a CMP and Google
  Consent Mode before running ads, and hold the Meta tags until consent is given.
- **Ad blockers:** if GTM or the Pixel is blocked, the form and redirect still work and leads
  still reach n8n. Only the analytics is lost.
- **A/B test (Phase 4):** the `variant` value comes from the visitor's assigned bucket. Nothing
  in GTM needs to change.
