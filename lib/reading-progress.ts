export const positionPrefix = "tlb.position.";
export const pauseKey = "tlb.pause-reading";
export type Place = {
  pct: number;
  block?: number;
  fraction?: number;
  time: number;
};

export function parsePlace(raw: string): Place | undefined {
  try {
    const v = JSON.parse(raw);
    // Earlier versions stored a single percentage.
    const pct = typeof v === "number" ? v : v?.pct;
    if (!Number.isInteger(pct) || pct < 5 || pct >= 95) return;
    const time = Number.isSafeInteger(v.time) && v.time > 0 ? v.time : 0;
    return Number.isInteger(v.block) &&
      v.block >= 0 &&
      Number.isFinite(v.fraction) &&
      v.fraction >= 0 &&
      v.fraction <= 1
      ? { pct, time, block: v.block, fraction: v.fraction }
      : { pct, time };
  } catch {
    return;
  }
}

export function readingShelf<T extends { href: string }>(
  rows: T[],
  read: (key: string) => string,
) {
  const items: { row: T; place: Place }[] = [];
  for (const row of rows) {
    const raw = read(positionPrefix + row.href);
    const place = raw && parsePlace(raw);
    if (place) items.push({ row, place });
  }
  return items.sort((a, b) => b.place.time - a.place.time);
}
