"use client";

import { useEffect, useState } from "react";
import { JAPANESE_QUOTES } from "@/data/quotes";

export default function QuoteOverlay() {
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % JAPANESE_QUOTES.length);
    }, 25000);
    return () => clearInterval(interval);
  }, []);

  if (dismissed) return null;

  const quote = JAPANESE_QUOTES[index];

  return (
    <div className="fixed bottom-4 right-4 z-30 max-w-xs bg-[#111111] text-[#f5f4f0] rounded-xl px-4 py-3 shadow-lg border border-white/10">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#e85d04]">
            {quote.jp}
          </div>
          <div className="text-[11px] font-medium text-white/75">
            {quote.romaji}
          </div>
          <p className="text-xs leading-relaxed text-white/95">{quote.en}</p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Close quote"
          className="text-xs text-white/50 hover:text-white px-1"
        >
          x
        </button>
      </div>
    </div>
  );
}
