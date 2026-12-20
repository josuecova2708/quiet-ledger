// First-touch attribution, kept in sessionStorage for the whole visit (browser only).
import { UTM_KEYS } from "./lead";

const KEY = "ql_attribution";

export type Attribution = Record<(typeof UTM_KEYS)[number], string> & {
  referrer: string;
  landing_url: string;
};

function fromLocation(): Attribution {
  const url = new URL(window.location.href);
  const utms = Object.fromEntries(UTM_KEYS.map((k) => [k, url.searchParams.get(k) ?? ""])) as Record<
    (typeof UTM_KEYS)[number],
    string
  >;
  // Defensive: never forward an email address that arrived in someone else's link.
  for (const k of [...url.searchParams.keys()]) if (/mail/i.test(k)) url.searchParams.delete(k);
  url.hash = "";
  return { ...utms, referrer: document.referrer, landing_url: url.toString() };
}

/**
 * Returns the attribution stored for this session, capturing it from the current URL on the
 * first call of the visit. Works (without persistence) if sessionStorage is unavailable.
 */
export function captureAttribution(): Attribution {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return JSON.parse(saved) as Attribution;
  } catch {
    // Storage blocked or corrupted: fall through to the live URL.
  }
  const current = fromLocation();
  try {
    sessionStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Private mode / storage disabled: nothing to persist.
  }
  return current;
}
