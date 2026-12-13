import { connection, getConnectedPieces } from "./related.ts";
export function trails(now = new Date()) {
  const pieces = getConnectedPieces(now);
  const links = pieces.map((a) =>
    pieces
      .flatMap((b, index) => {
        const link = connection(a, b);
        return link ? [{ index, ...link }] : [];
      })
      .sort(
        (a, b) =>
          b.score - a.score ||
          pieces[b.index].date.localeCompare(pieces[a.index].date),
      ),
  );
  return pieces.flatMap((seed, i) => {
    const path = [{ index: i, reasons: [] as string[] }];
    for (const next of links[i]) {
      const last = links[next.index].find(
        (c) =>
          c.index !== i &&
          (!seed.series || pieces[c.index].series !== seed.series),
      );
      if (last) {
        path.push(next, last);
        break;
      }
    }
    if (path.length !== 3) return [];
    return [
      path.map(({ index, reasons }) => {
        const { href, title, kind } = pieces[index];
        return { href, title, kind, reasons };
      }),
    ];
  });
}
