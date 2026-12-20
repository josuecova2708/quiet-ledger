import { after } from "next/server";
import { HONEYPOT, leadSchema, type LeadPayload, type LeadResponse } from "@/lib/lead";

// Room for a slow n8n cold start to finish in the background (see deliver()).
export const maxDuration = 60;

/** The visitor never waits longer than this for n8n. */
const RESPONSE_BUDGET_MS = 3000;
/** Each delivery attempt may run this long in the background (Azure Container Apps cold start). */
const ATTEMPT_TIMEOUT_MS = 25_000;
const MAX_BODY_BYTES = 8 * 1024;

type Delivery = "delivered" | "failed" | "skipped";

const reply = (body: LeadResponse, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Structured server log. Never includes the email address. */
function log(level: "info" | "warn" | "error", event: string, data: Record<string, unknown> = {}) {
  console[level](JSON.stringify({ event, ...data }));
}

/**
 * Sends the lead to n8n. Never throws. One retry on network errors and 5xx, never on a
 * timeout (n8n may already have the lead, and a retry could send Day 1 twice).
 */
async function deliver(payload: LeadPayload): Promise<Delivery> {
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) {
    log("error", "lead_forward_skipped", { reason: "N8N_WEBHOOK_URL is not set", variant: payload.variant });
    return "skipped";
  }
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (process.env.N8N_WEBHOOK_SECRET) headers["x-webhook-secret"] = process.env.N8N_WEBHOOK_SECRET;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const started = Date.now();
    try {
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
        cache: "no-store",
      });
      const ms = Date.now() - started;
      if (res.ok) {
        log("info", "lead_forwarded", { attempt, status: res.status, ms, variant: payload.variant });
        return "delivered";
      }
      log("error", "lead_forward_failed", { attempt, status: res.status, ms, variant: payload.variant });
      if (res.status < 500) return "failed"; // a 4xx will not fix itself on retry
    } catch (err) {
      const timedOut = err instanceof Error && err.name === "TimeoutError";
      log("error", "lead_forward_failed", {
        attempt,
        reason: timedOut ? "timeout" : err instanceof Error ? err.message : String(err),
        ms: Date.now() - started,
        variant: payload.variant,
      });
      if (timedOut) return "failed";
    }
    if (attempt === 1) await sleep(1000);
  }
  return "failed";
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin fetches from some browsers omit it; CORS still applies
  try {
    const host = new URL(origin).host;
    return host === request.headers.get("host") || host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ ok: false, error: "forbidden" }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return reply({ ok: false, error: "bad_request" }, 415);
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return reply({ ok: false, error: "bad_request" }, 413);
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return reply({ ok: false, error: "bad_request" }, 413);
    body = JSON.parse(raw);
  } catch {
    return reply({ ok: false, error: "bad_request" }, 400);
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues.find((i) => i.path[0] === "email") ?? parsed.error.issues[0];
    return reply({ ok: false, error: "invalid", message: issue?.message }, 400);
  }

  const { [HONEYPOT]: trap, ...lead } = parsed.data;
  if (trap) {
    // Bot: pretend it worked so it learns nothing, but do not forward.
    log("warn", "lead_honeypot", { variant: lead.variant });
    return reply({ ok: true });
  }

  const payload: LeadPayload = { ...lead, timestamp: new Date().toISOString() };
  const delivery = deliver(payload);

  let timer: ReturnType<typeof setTimeout> | undefined;
  const outcome = await Promise.race([
    delivery,
    new Promise<"pending">((resolve) => {
      timer = setTimeout(() => resolve("pending"), RESPONSE_BUDGET_MS);
    }),
  ]);
  clearTimeout(timer);

  if (outcome === "pending") {
    // n8n is slow (cold start): answer the visitor now, keep delivering in the background.
    log("warn", "lead_forward_deferred", { budget_ms: RESPONSE_BUDGET_MS, variant: payload.variant });
    after(() => delivery);
  }

  // The visitor always gets success once the email is valid; failures are logged above.
  return reply({ ok: true });
}
