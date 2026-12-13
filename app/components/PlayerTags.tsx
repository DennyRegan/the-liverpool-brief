import { directoryNames } from "@/lib/content/directory";
import Link from "next/link";
import { playerName } from "@/lib/content/player-names";
import { getPlayerPageSlugs, PLAYERS_PATH } from "@/lib/content/players";

/** Player tags at the foot of an article. Prefer a dedicated collection, then an existing directory entry. */
export function PlayerTags({ players }: { players?: readonly string[] }) {
  if (!players?.length) return null;
  const pages = new Set(getPlayerPageSlugs());
  const { names } = directoryNames();
  return (
    <nav className="player-tags" aria-label="Players in this article">
      <span className="eyebrow">Players</span>
      <ul role="list">
        {players.map(slug => {
          const href = pages.has(slug) ? PLAYERS_PATH + "/" + slug : names.has(slug) ? PLAYERS_PATH + "#" + slug : null;
          return <li key={slug}>
            {href ? <Link href={href}>{playerName(slug)}</Link> : <span>{playerName(slug)}</span>}
          </li>;
        })}
      </ul>
    </nav>
  );
}
