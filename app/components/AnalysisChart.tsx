"use client";

import { useState } from "react";

export function AnalysisChart({ src, alt }: { src: string; alt: string }) {
  const [large, setLarge] = useState(false);
  const action = large ? "Fit chart to page" : "Enlarge chart";
  return (
    <span className="article-chart">
      <button type="button" aria-label={action + ": " + alt} onClick={() => setLarge(!large)}>
        {action}
      </button>
      <span className="chart-window" tabIndex={large ? 0 : undefined}
        role={large ? "region" : undefined} aria-label={large ? alt : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" decoding="async" />
      </span>
    </span>
  );
}
