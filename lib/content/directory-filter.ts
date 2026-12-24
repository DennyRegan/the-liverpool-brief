import type { directory, directoryWithHistory } from "./directory.ts";
import { fold } from "../library-search.ts";
export type Entry = ReturnType<typeof directory>[number];
export type DirectoryEntry = ReturnType<typeof directoryWithHistory>[number];
type Player = Entry & { early?: DirectoryEntry["early"] };

export function seasonRows(player: Player) {
  return player.early ? [...player.rows, ...player.early] : player.rows;
}

export function filterPlayers<T extends Player>(
  rows: T[],
  q: string,
  season: string,
  kind: string,
) {
  return rows.filter(
    (p) =>
      fold(p.name).includes(fold(q)) &&
      (!season || seasonRows(p).some((r) => r.season === season)) &&
      (!kind ||
        (kind === "bio"
          ? p.bio
          : kind === "writing"
            ? p.writing.length > 0
            : seasonRows(p).some(
                (r) =>
                  r.goals !== undefined && (!season || r.season === season),
              ))),
  );
}
