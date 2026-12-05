"use client";

import { useState } from "react";
import facts from "@/public/facts/facts.json";
import { useEditionDate } from "@/lib/useEditionDate";

/** Facts that have been written, ordered by day (days until Christmas). */
const written = facts.filter((f) => f.fact.trim() !== "").sort((a, b) => a.day - b.day);

/**
 * The fact for a given countdown. A day with no fact keeps showing the most
 * recent one: the nearest day further from Christmas. Past the last fact
 * (just after Christmas), it wraps around to the year's final fact.
 */
export function factFor(daysUntilChristmas: number): { day: number; fact: string } | null {
  if (written.length === 0) return null;
  return written.find((f) => f.day >= daysUntilChristmas) ?? written[0];
}

/** The front page's Christmas fact, keyed to the countdown in the masthead. */
export default function DailyFact() {
  const date = useEditionDate();
  const entry = date ? factFor(date.daysUntilChristmas) : null;
  const fact = entry?.fact ?? null;
  const [copied, setCopied] = useState(false);

  async function share() {
    if (!date || !entry) return;
    const days = date.daysUntilChristmas;
    // Only mention the countdown when the fact belongs to today.
    const countdown =
      entry.day === days ? `There\u2019s ${days} ${days === 1 ? "day" : "days"} until Christmas!\n\n` : "";
    const text = `Thank you for subscribing to 🎅Christmas Facts🎄!

${countdown}Did you know? ${entry.fact}

To unsubscribe from Christmas facts,`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (e.g. insecure context): leave the button unchanged.
    }
  }

  return (
    <section>
      <h2 className="section-head">Did you know?</h2>
      <p className="min-h-[4.5em] text-[18px] leading-normal">{fact}</p>
      {fact && (
        <p className="mt-4">
          <button type="button" onClick={share} className="paper-button sc">
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span aria-live="polite">{copied ? "Copied" : "Share"}</span>
          </button>
        </p>
      )}
    </section>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <rect x="5.5" y="5.5" width="8" height="8" rx="1" />
      <path d="M10.5 3V2.5a1 1 0 0 0-1-1h-7a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1H3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M3 8.5l3.2 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
