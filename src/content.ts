// All user-facing copy lives here so it can be changed without touching components.

export type Variant = "a" | "b";

export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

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
  },
  microcopy: "Free. No upsell in the course. Unsubscribe in one click.",
  video: {
    // YouTube or Vimeo URL. The iframe loads only after the visitor clicks play.
    // TODO: replace with the real intro video before launch.
    url: "",
    label: "WATCH THE 2-MIN INTRO",
    ariaLabel: "Play the 2-minute intro video",
    iframeTitle: "Quiet Ledger — 2-minute intro",
    unavailable: "The intro video is not published yet.",
    // Optional real thumbnail. When null, the drawn chart from the design is shown.
    thumbnail: null as Photo | null,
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

export const instructor = {
  eyebrow: "03 / WHO WRITES IT",
  // Concept project: placeholders on purpose. Never invent a person here.
  name: "[INSTRUCTOR NAME]",
  bio: "[Short, verifiable bio: role, years teaching, where. Concept project — replace with the real instructor before launch.]",
  // Set to a real photo (e.g. { src: "/instructor.jpg", width: 840, height: 840, alt: "…" }).
  photo: null as Photo | null,
  photoPlaceholder: "Instructor photo (sample)",
};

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
