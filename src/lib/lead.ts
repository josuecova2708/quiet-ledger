// Lead schema shared by the form (client) and POST /api/lead (server).
// zod/mini: same validation as classic zod, a fraction of the browser bundle.
import * as z from "zod/mini";
import { hero, type Variant } from "@/content";

const errors = hero.form.errors;

/** Name of the hidden honeypot field. Humans never see it; bots tend to fill it. */
export const HONEYPOT = "ql_extra";

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export const emailSchema = z.pipe(
  z.string({ error: errors.required }).check(
    z.trim(),
    z.toLowerCase(),
    z.minLength(1, errors.required),
    z.maxLength(254, errors.invalid),
  ),
  z.email({ error: errors.invalid }),
);

/** Attribution must never block a lead: anything odd becomes "" and long values are cut. */
const text = (max: number) =>
  z.pipe(
    z.optional(z.unknown()),
    z.transform((v) => (typeof v === "string" ? v.trim().slice(0, max) : "")),
  );

export const leadSchema = z.object({
  email: emailSchema,
  variant: z.catch(z.enum(["a", "b"]), "a"),
  utm_source: text(200),
  utm_medium: text(200),
  utm_campaign: text(200),
  utm_content: text(200),
  utm_term: text(200),
  referrer: text(2000),
  landing_url: text(2000),
  [HONEYPOT]: text(200),
});

/** Exactly what n8n receives. */
export type LeadPayload = {
  email: string;
  variant: Variant;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  referrer: string;
  landing_url: string;
  timestamp: string; // ISO 8601, set by the server
};

export type LeadResponse = { ok: true } | { ok: false; error: "invalid" | "bad_request" | "forbidden"; message?: string };
