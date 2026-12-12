import type { LibraryRow } from "./content/library.ts";
export function fold(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
export function findRows(rows: LibraryRow[], query: string) {
  const phrase = fold(query);
  if (!phrase) return rows;
  const words = phrase.split(" ");
  return rows
    .map((row) => {
      const title = fold(row.title),
        detail = fold(row.detail),
        body = fold(row.keywords);
      const rank = title.startsWith(phrase)
        ? 5
        : title.includes(phrase)
          ? 4
          : detail.includes(phrase)
            ? 3
            : words.every((w) => (title + " " + detail).includes(w))
              ? 2
              : words.every((w) => (title + " " + detail + " " + body).includes(w))
                ? 1
                : 0;
      return { rank, row };
    })
    .filter((r) => r.rank)
    .sort((a, b) => b.rank - a.rank)
    .map((r) => r.row);
}
