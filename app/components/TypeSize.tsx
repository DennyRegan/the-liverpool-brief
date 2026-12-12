"use client";
import { useState } from "react";
export function TypeSize() {
  const [large, setLarge] = useState(false);
  return (
    <button
      className="type-size"
      title="Larger text"
      aria-label="Larger article text"
      aria-pressed={large}
      onClick={() => setLarge(!large)}
    >
      A<span>A</span>
    </button>
  );
}
