"use client";

import type { FormEvent } from "react";
import { hero } from "@/content";

export const EMAIL_INPUT_ID = "email";

// Phase 1: layout and native validation only. Submission to /api/lead is wired in Phase 2.
export function LeadForm() {
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <form
      id="join"
      onSubmit={onSubmit}
      className="flex max-w-[560px] scroll-mt-6 flex-wrap gap-3"
    >
      <label htmlFor={EMAIL_INPUT_ID} className="sr-only">
        {hero.form.label}
      </label>
      <input
        id={EMAIL_INPUT_ID}
        name="email"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        placeholder={hero.form.placeholder}
        className="min-h-14 min-w-0 flex-[1_1_260px] appearance-none rounded-none border border-line-3 bg-field px-[18px] font-mono text-[15px] text-fg"
      />
      <button
        type="submit"
        className="cta min-h-14 flex-none cursor-pointer rounded-none border-0 px-[26px] font-mono text-sm font-medium tracking-[1.5px]"
      >
        {hero.form.button}
      </button>
    </form>
  );
}
