// All user-facing copy lives here so it can be changed without touching components.

export type Variant = "a" | "b";

export const site = {
  name: "Quiet Ledger",
  title: "Quiet Ledger — Free 5-day crypto course, without the hype",
  description:
    "Five short emails that explain how crypto actually works — wallets, risk, fees and scams — before you put a single dollar in. Free, 10 minutes a day.",
  ogAlt: "Quiet Ledger — Crypto, without the hype. A free 5-day email course.",
  locale: "en_US",
};

export const header = {
  logoLabel: "Quiet Ledger — back to top",
  wordmark: "QUIET LEDGER",
  cta: "START THE FREE COURSE →",
};

export const hero = {
  eyebrow: "■ FREE EMAIL COURSE · 5 DAYS · 10 MIN A DAY",
  // Phase 4 A/B test. The second line keeps its "\n" break (rendered with pre-line).
  headline: {
    a: { line1: "Crypto,", line2: "WITHOUT\nTHE HYPE." },
    b: { line1: "Learn crypto", line2: "IN 5 CALM DAYS." },
  } satisfies Record<Variant, { line1: string; line2: string }>,
  sub: "Five short emails that explain how crypto actually works — wallets, risk, fees and scams — before you put a single dollar in.",
  form: {
    label: "Email address",
    placeholder: "you@email.com",
    button: "START THE FREE COURSE",
    sending: "SENDING…",
    honeypotLabel: "Leave this field empty",
    errors: {
      required: "Enter your email address.",
      invalid: "That email address doesn’t look right. Check it for typos.",
      network: "Couldn’t reach the server. Check your connection and try again.",
      timeout: "This is taking longer than it should. Please try again.",
      generic: "Something went wrong on our side. Please try again.",
    },
  },
  microcopy: "Free. No upsell in the course. Unsubscribe in one click.",
  // Silent decorative loop. Plays only while on screen; never under reduced motion.
  media: {
    poster: { src: "/media/poster.webp", width: 1080, height: 1350 },
    video: "/media/hero-loop.mp4",
    label: "5 DAYS · 10 MIN A DAY",
  },
};

export const problem = {
  eyebrow: "01 / THE PROBLEM",
  title: "Most people learn crypto from the loudest person in the room.",
  items: [
    {
      label: "FOMO",
      text: "Buying because a chart went up, not because you understand what you bought.",
    },
    {
      label: "HIDDEN FEES",
      text: "Spreads, gas and withdrawal costs nobody mentions until they hit your balance.",
    },
    {
      label: "SCAMS",
      text: "Fake support agents, drainer links and \u201Cguaranteed\u201D returns that look real.",
    },
  ],
};

export const days = {
  eyebrow: "02 / WHAT ARRIVES IN YOUR INBOX",
  title: "One idea a day.",
  titleAccent: "No jargon.",
  items: [
    {
      day: "DAY 01",
      title: "What a blockchain really is",
      text: "A ledger anyone can check — and what that does and does not protect you from.",
    },
    {
      day: "DAY 02",
      title: "Wallets & keys",
      text: "Custodial vs self-custody, seed phrases, and the one mistake that is never reversible.",
    },
    {
      day: "DAY 03",
      title: "The real cost of a trade",
      text: "Spreads, network fees and withdrawal costs, with a worked example.",
    },
    {
      day: "DAY 04",
      title: "Spotting scams",
      text: "The six patterns behind most crypto scams, and how to check a link before you click.",
    },
    {
      day: "DAY 05",
      title: "Risk before returns",
      text: "Position sizing, volatility, and a simple checklist to use before any decision.",
    },
  ],
};

// ---------------------------------------------------------------------------
// Day 1 email. Single source for the on-page preview AND the real email that
// n8n sends (see dayOneEmailText / dayOneEmailHtml below, `npm run email`).
// ---------------------------------------------------------------------------

export const dayOneEmail = {
  fromName: "Quiet Ledger",
  fromEmail: "hello@quietledger.example",
  subject: "Day 1 — What a blockchain really is (10 min)",
  preheader: "A shared record anyone can check — and what that does not protect you from.",
  // Keep JPG: most email clients do not support WebP.
  headerImage: { src: "/media/email-header.jpg", width: 1200, height: 400, alt: "Day 1 of 5" },
  greeting: "Hi,",
  paragraphs: [
    "A blockchain is a shared record of transactions. Instead of one bank keeping the books, thousands of computers keep identical copies and agree on every new entry before it is added.",
    "Because anyone can check that record, it is very hard to quietly change the past. That is the real idea behind crypto: a history that no single company controls and anyone can verify.",
    "What a blockchain does not do is protect you from your own mistakes. If you send coins to the wrong address, or to a scammer, the record keeps that transfer perfectly. There is no bank to call and no undo button.",
    "So a blockchain gives you transparency, not safety. Safety comes from how you store your keys and what you choose to click, and that is what the next four days are about.",
  ],
  exerciseTitle: "Today's exercise (2 minutes)",
  exercise:
    "Search for “Bitcoin block explorer” and open one. Look at the latest block. You do not need an account or any coins. Notice that every transaction is visible, but no names are attached.",
  next: "Tomorrow: wallets and keys, and the one mistake that is never reversible.",
  signoff: "— Quiet Ledger",
  disclaimer:
    "Educational content only. Not financial advice. Crypto assets are volatile and you can lose money.",
  // n8n replaces {{unsubscribe_url}} before sending.
  unsubscribe: "You are getting this because you signed up for the free Quiet Ledger course. Unsubscribe: {{unsubscribe_url}}",
};

export const emailPreview = {
  eyebrow: "03 / WHAT DAY 1 LOOKS LIKE",
  fromLabel: "From",
  subjectLabel: "Subject",
  // How many lesson paragraphs the on-page card shows before the cut-off fade.
  previewParagraphs: 3,
  continueLabel: "Continue in your inbox",
  meta: "5 emails · 1 per day · unsubscribe anytime",
  progressLabel: "Day 1 of 5",
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Plain-text version of the Day 1 email (for the text/plain part). */
export function dayOneEmailText(): string {
  const e = dayOneEmail;
  return [
    e.greeting,
    ...e.paragraphs,
    `${e.exerciseTitle}: ${e.exercise}`,
    e.next,
    e.signoff,
    "---",
    e.disclaimer,
    e.unsubscribe,
  ].join("\n\n");
}

/** Absolute URL of the email header image, e.g. https://<site>/media/email-header.jpg. */
export function dayOneEmailImageUrl(siteUrl: string): string {
  return new URL(dayOneEmail.headerImage.src, siteUrl.replace(/\/+$/, "") + "/").toString();
}

/**
 * Simple, table-based, inline-styled HTML version of the Day 1 email.
 * `siteUrl` must be the public https site: email clients only load absolute https images.
 */
export function dayOneEmailHtml(siteUrl: string): string {
  const e = dayOneEmail;
  const img = dayOneEmailImageUrl(siteUrl);
  const p = (text: string, extra = "") =>
    `<p style="margin:0 0 18px;font-family:Menlo,Consolas,'Courier New',monospace;font-size:15px;line-height:1.7;color:#C9C6BF;${extra}">${escapeHtml(text)}</p>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>${escapeHtml(e.subject)}</title></head>
<body style="margin:0;padding:0;background:#0A0A0B;">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(e.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0A0A0B" style="background:#0A0A0B;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#121213" style="width:100%;max-width:600px;background:#121213;border:1px solid #3A3936;">
<tr><td><img src="${img}" width="600" alt="${escapeHtml(e.headerImage.alt)}" style="display:block;width:100%;max-width:600px;height:auto;border:0;"></td></tr>
<tr><td style="padding:32px 32px 8px;">
<h1 style="margin:0 0 24px;font-family:Arial,Helvetica,sans-serif;font-size:24px;line-height:1.25;color:#EDEBE6;">${escapeHtml(e.subject)}</h1>
${p(e.greeting)}
${e.paragraphs.map((t) => p(t)).join("\n")}
<p style="margin:8px 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;color:#F2B544;">${escapeHtml(e.exerciseTitle)}</p>
${p(e.exercise)}
${p(e.next)}
${p(e.signoff, "color:#EDEBE6;")}
</td></tr>
<tr><td style="padding:16px 32px 28px;border-top:1px solid #2A2A2C;font-family:Menlo,Consolas,'Courier New',monospace;font-size:12px;line-height:1.7;color:#8E8B85;">
${escapeHtml(e.disclaimer)}<br>${escapeHtml(e.unsubscribe).replace("{{unsubscribe_url}}", '<a href="{{unsubscribe_url}}" style="color:#8E8B85;">{{unsubscribe_url}}</a>')}
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

export const faq = {
  eyebrow: "04 / QUESTIONS",
  items: [
    {
      q: "Is it really free?",
      a: "Yes. Five emails, no card required, and no sales pitch inside the lessons.",
    },
    {
      q: "Do I need to own crypto?",
      a: "No. The course is built for people who have not bought anything yet.",
    },
    {
      q: "Will you tell me what to buy?",
      a: "No. This is education, not financial advice. You will learn how to evaluate things yourself.",
    },
    {
      q: "How long does each lesson take?",
      a: "About 10 minutes. Each email has one idea and one short exercise.",
    },
    {
      q: "What happens to my email?",
      a: "It is used to send the course. You can unsubscribe from any email in one click.",
    },
  ],
};

export const finalCta = {
  line1: "Understand it first.",
  line2: "THEN DECIDE.",
  cta: "START THE FREE COURSE",
};

export const stickyCta = {
  cta: "START THE FREE COURSE",
};

export const thankYou = {
  title: "You’re in — Quiet Ledger",
  description: "Your free 5-day crypto course is on its way.",
  eyebrow: "■ SUBSCRIBED · DAY 1 OF 5",
  line1: "You’re in.",
  line2: "CHECK YOUR INBOX.",
  body: "Day 1 arrives in the next few minutes from hello@quietledger.example. One idea, about 10 minutes, no jargon.",
  tipsTitle: "IF YOU CAN’T FIND IT",
  tips: [
    "Check your Spam or Promotions folder and move the email to your inbox, so Days 2–5 land in the right place.",
    "Add hello@quietledger.example to your contacts.",
  ],
  back: "← Back to Quiet Ledger",
};

export const footer = {
  disclaimer:
    "Educational content only. Not financial advice. Crypto assets are volatile and you can lose money.",
  credit: "Concept project by Josue Covarrubias",
  links: [
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
  ],
};

export const legal = {
  updated: "December 19, 2026",
  backLabel: "← Back to Quiet Ledger",
  privacy: {
    title: "Privacy",
    description: "How Quiet Ledger handles your email address and site analytics.",
    sections: [
      {
        heading: "What we collect",
        body: "Your email address when you sign up for the course. We also keep the campaign details of the link that brought you here (UTM parameters and referring page) so we know which channels work.",
      },
      {
        heading: "How we use it",
        body: "Only to send you the five course emails. Your address is stored in a private spreadsheet that our email automation uses. We do not sell or share it.",
      },
      {
        heading: "Analytics and pixels",
        body: "This site uses Google Tag Manager, Google Analytics and the Meta Pixel to measure visits and sign-ups. They may set cookies. You can block them with your browser settings or an ad blocker. The course still works.",
      },
      {
        heading: "Your choices",
        body: "Every email has a one-click unsubscribe link. To have your address deleted, reply to any course email and ask.",
      },
      {
        heading: "Concept project",
        body: "Quiet Ledger is a fictional brand built as a portfolio project. Do not treat this page as legal advice for your own site.",
      },
    ],
  },
  terms: {
    title: "Terms",
    description: "The terms for using the Quiet Ledger site and free email course.",
    sections: [
      {
        heading: "Education, not advice",
        body: "Everything on this site and in the course is general education. It is not financial, investment, tax or legal advice. Nothing here recommends buying or selling any asset.",
      },
      {
        heading: "Risk",
        body: "Crypto assets are volatile and you can lose some or all of your money. Make your own decisions, and talk to a licensed professional about your situation.",
      },
      {
        heading: "The course",
        body: "The course is free. We may change or stop it at any time. You can unsubscribe whenever you like.",
      },
      {
        heading: "Concept project",
        body: "Quiet Ledger is a fictional brand built as a portfolio project. These terms are a short sample, not a reviewed legal document.",
      },
    ],
  },
};
