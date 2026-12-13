export function chosen<T extends { id: string }>(raw: string, rows: T[]) {
  const ids = [...new Set(raw.split("\n"))];
  return ids.flatMap((id) => rows.filter((r) => r.id === id));
}
export function personalYears(
  first: string,
  years: { id: string; honours: number; titles: number }[],
) {
  const start = years.findIndex((y) => y.id === first);
  if (start < 0) return;
  const list = years.slice(start);
  return {
    seasons: list.length,
    honours: list.reduce((sum, r) => sum + r.honours, 0),
    titles: list.reduce((sum, r) => sum + r.titles, 0),
  };
}
