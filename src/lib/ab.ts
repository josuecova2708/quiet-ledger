import type { Variant } from "@/content";

/** Cookie that keeps a visitor on the same headline variant. */
export const AB_COOKIE = "ql_variant";
export const AB_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days, in seconds

export function isVariant(value: unknown): value is Variant {
  return value === "a" || value === "b";
}

/** 50/50 assignment for a visitor without a cookie. */
export function pickVariant(): Variant {
  return crypto.getRandomValues(new Uint8Array(1))[0] < 128 ? "a" : "b";
}
