"use client";

import { useEffect } from "react";
import { readSession, STORAGE, track, writeSession } from "@/lib/tracking";

/**
 * generate_lead on /thank-you: once per session, and only after a real sign-up in this
 * session (so bookmarks, refreshes and direct visits don't count as conversions).
 */
export function GenerateLead() {
  useEffect(() => {
    if (readSession(STORAGE.generateLeadSent)) return;
    const storageWorks = writeSession(STORAGE.generateLeadSent, "1");
    // If storage is blocked we can't tell; count it rather than lose a real conversion.
    if (storageWorks && !readSession(STORAGE.leadSubmitted)) {
      sessionStorage.removeItem(STORAGE.generateLeadSent);
      return;
    }
    track("generate_lead");
  }, []);

  return null;
}
