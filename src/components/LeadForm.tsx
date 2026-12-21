"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { hero, type Variant } from "@/content";
import { captureAttribution } from "@/lib/attribution";
import { emailSchema, HONEYPOT, type LeadResponse } from "@/lib/lead";
import { STORAGE, track, trackThen, writeSession } from "@/lib/tracking";

export const EMAIL_INPUT_ID = "email";
const ERROR_ID = "email-error";
const HONEYPOT_ID = "ql-extra";
/** The server answers within ~3s; this only guards against a dead connection. */
const CLIENT_TIMEOUT_MS = 12_000;

const copy = hero.form;

export function LeadForm({ variant = "a" }: { variant?: Variant }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false); // synchronous guard against double submit
  const started = useRef(false); // form_start fires once per page view
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    captureAttribution(); // first-touch UTMs/referrer, stored for the session
  }, []);

  function fail(message: string) {
    inFlight.current = false;
    setSubmitting(false);
    setError(message);
    inputRef.current?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;

    const data = new FormData(event.currentTarget);
    const email = emailSchema.safeParse(data.get("email") ?? "");
    if (!email.success) {
      fail(email.error.issues[0]?.message ?? copy.errors.invalid);
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // The email travels only in the JSON body, never in a URL.
        body: JSON.stringify({
          email: email.data,
          variant,
          ...captureAttribution(),
          [HONEYPOT]: data.get(HONEYPOT) ?? "",
        }),
        signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
      });
      const body = (await res.json().catch(() => null)) as LeadResponse | null;
      if (res.ok && body?.ok) {
        writeSession(STORAGE.leadSubmitted, "1"); // lets /thank-you send generate_lead
        // Full page load (not client routing) so every GTM "All Pages" tag fires on /thank-you.
        // The button stays locked until the browser leaves.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Full page loads on purpose: GTM "All Pages" tags (Meta PageView) must fire on every page. See TRACKING.md.
        trackThen("lead_submit", undefined, () => window.location.assign("/thank-you"));
        return;
      }
      fail(body && !body.ok && body.message ? body.message : copy.errors.generic);
    } catch (err) {
      fail(err instanceof Error && err.name === "TimeoutError" ? copy.errors.timeout : copy.errors.network);
    }
  }

  return (
    <form
      id="join"
      noValidate
      onSubmit={onSubmit}
      aria-busy={submitting}
      className="relative flex max-w-[560px] scroll-mt-6 flex-wrap gap-3"
    >
      <label htmlFor={EMAIL_INPUT_ID} className="sr-only">
        {copy.label}
      </label>
      <input
        ref={inputRef}
        id={EMAIL_INPUT_ID}
        name="email"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        spellCheck={false}
        placeholder={copy.placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? ERROR_ID : undefined}
        onInput={() => error && setError(null)}
        onFocus={() => {
          if (started.current) return;
          started.current = true;
          track("form_start");
        }}
        className={`min-h-14 min-w-0 flex-[1_1_260px] appearance-none rounded-none border bg-field px-[18px] font-mono text-[15px] text-fg ${
          error ? "border-accent" : "border-line-3"
        }`}
      />

      {/* Honeypot: off-screen, skipped by keyboard and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[10000px] top-0 h-px w-px overflow-hidden">
        <label htmlFor={HONEYPOT_ID}>{copy.honeypotLabel}</label>
        <input id={HONEYPOT_ID} name={HONEYPOT} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <button
        type="submit"
        disabled={submitting}
        // Mouse, tap and Enter in the field (implicit submit clicks the button) all count.
        // Clicks while a submit is in flight are ignored by the form, so they are not tracked
        // either (a double tap gives one cta_click, matching the single request).
        onClick={() => {
          if (!inFlight.current) track("cta_click", { location: "hero" });
        }}
        className="cta min-h-14 flex-none cursor-pointer rounded-none border-0 px-[26px] font-mono text-sm font-medium tracking-[1.5px] disabled:cursor-wait"
      >
        {/* Both labels share one grid cell, so the button never changes width. */}
        <span className="grid">
          <span className={`[grid-area:1/1] ${submitting ? "invisible" : ""}`}>{copy.button}</span>
          <span className={`[grid-area:1/1] ${submitting ? "" : "invisible"}`}>{copy.sending}</span>
        </span>
      </button>

      <p
        id={ERROR_ID}
        role="alert"
        className={`m-0 basis-full font-mono text-[13px] leading-[1.5] text-accent ${error ? "" : "hidden"}`}
      >
        {error && <>■ {error}</>}
      </p>
    </form>
  );
}
