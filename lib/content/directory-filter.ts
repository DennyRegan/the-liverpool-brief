import type { directory } from "./directory.ts";
import { fold } from "../library-search.ts";
export type Entry = ReturnType<typeof directory>[number];
export function filterPlayers(
  rows: Entry[],
  q: string,
  season: string,
  kind: string,
) {
  return rows.filter(
    (p) =>
      fold(p.name).includes(fold(q)) &&
      (!season || p.rows.some((r) => r.season === season)) &&
      (!kind ||
        (kind === "bio"
          ? p.bio
          : kind === "writing"
            ? p.writing.length > 0
            : p.rows.some(
                (r) =>
                  r.goals !== undefined && (!season || r.season === season),
              ))),
  );
}
