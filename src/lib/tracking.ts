// Typed dataLayer helper (browser only). See TRACKING.md for the GTM side.
import type { Variant } from "@/content";

export type CtaLocation = "header" | "hero" | "final" | "sticky";
export type ScrollPercent = 25 | 50 | 75 | 90;

type NoParams = Record<never, never>;

/** Every custom event and its parameters. `variant` is added to all of them automatically. */
export type TrackingEvents = {
  cta_click: { location: CtaLocation };
  form_start: NoParams;
  lead_submit: NoParams;
  scroll_depth: { percent: ScrollPercent };
  generate_lead: NoParams;
};

type ParamKey = { [E in keyof TrackingEvents]: keyof TrackingEvents[E] }[keyof TrackingEvents];

/**
 * GTM merges every push into one data model, so a `percent` from scroll_depth would still be
 * there when cta_click fires. Each push resets all known params, so a tag only sees its own.
 */
const PARAM_KEYS: ParamKey[] = ["location", "percent"];

type Args<E extends keyof TrackingEvents> = TrackingEvents[E] extends NoParams
  ? [params?: TrackingEvents[E]]
  : [params: TrackingEvents[E]];

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    qlVariant?: Variant;
    google_tag_manager?: unknown;
  }
}

export const STORAGE = {
  variant: "ql_variant",
  leadSubmitted: "ql_lead_submitted",
  generateLeadSent: "ql_generate_lead_sent",
} as const;

export function readSession(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: string): boolean {
  try {
    sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** The visitor's headline variant: set on load by <DataLayerInit>, kept for the session. */
export function getVariant(): Variant {
  const v = window.qlVariant ?? readSession(STORAGE.variant);
  return v === "b" ? "b" : "a";
}

function buildPush<E extends keyof TrackingEvents>(event: E, params?: TrackingEvents[E]) {
  const reset = Object.fromEntries(PARAM_KEYS.map((k) => [k, undefined]));
  return { ...reset, event, variant: getVariant(), ...params };
}

/** Push one event to window.dataLayer. */
export function track<E extends keyof TrackingEvents>(event: E, ...[params]: Args<E>): void {
  if (typeof window === "undefined") return;
  (window.dataLayer ??= []).push(buildPush(event, params));
}

/**
 * Push an event, then run `next` once GTM has fired its tags (eventCallback), or after
 * `timeoutMs` if GTM is slow, blocked or not installed. Used before leaving the page.
 */
export function trackThen<E extends keyof TrackingEvents>(
  event: E,
  params: TrackingEvents[E] | undefined,
  next: () => void,
  timeoutMs = 1200,
): void {
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    next();
  };
  const push: Record<string, unknown> = buildPush(event, params);
  if (window.google_tag_manager) {
    push.eventCallback = go;
    push.eventTimeout = timeoutMs;
    setTimeout(go, timeoutMs + 300); // in case the callback never comes
  } else {
    setTimeout(go, 0); // no GTM on the page: nothing to wait for
  }
  (window.dataLayer ??= []).push(push);
}
