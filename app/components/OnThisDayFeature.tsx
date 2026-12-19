import Link from "next/link";
import { dailyReading } from "@/lib/content/anniversary";
import { ON_THIS_DAY_PATH } from "@/lib/content/looking-back";
import { LeagueCredit } from "./LeagueCredit";
import styles from "./OnThisDayFeature.module.css";

export function OnThisDayFeature({ collection = false, readings = dailyReading() } = {}) {
  const [story, ...others] = readings;
  if (!story || (collection && story.label === "League record")) return null;
  const date = new Date(story.event + "T12:00Z").toLocaleDateString("en-GB", {
    timeZone: "Europe/London", day: "numeric", month: "long", year: "numeric",
  });
  return (
    <section className={styles.feature} aria-label="Today in Liverpool history">
      <div className={styles.dateline}>
        <span>{collection ? story.label : "On This Day"}</span>
        <time dateTime={story.event}>{date}</time>
      </div>
      <div>
        {!collection && <p className={styles.kind}>{story.label}</p>}
        <h2 className={styles.title}><Link href={story.href}>{story.title} →</Link></h2>
        <p className={styles.deck}>{story.excerpt}</p>
        {story.label === "League record" && <LeagueCredit />}
        {!collection && <Link className={styles.more} href={ON_THIS_DAY_PATH}>Explore On This Day →</Link>}
        {collection && others.map(item =>
          <Link className={styles.more} key={item.href} href={item.href}>
            {item.event.slice(0, 4)} · {item.title} →
          </Link>
        )}
      </div>
    </section>
  );
}
