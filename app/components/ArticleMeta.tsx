import { categoryLabel, formatListDate, getReadingTime } from "@/lib/format";
import { ReganOnFootballLabel } from "./ReganOnFootballLabel";

export function ArticleMeta({ category, matchType, date, body, tags, aiAssisted, author = false, showColumn = true, showCategory = true }: {
  category: string;
  matchType?: string;
  date: string;
  body: string;
  tags?: string[];
  author?: boolean;
  aiAssisted?: boolean;
  showColumn?: boolean;
  showCategory?: boolean;
}) {
  return (
    <p className="article-meta">
      {showCategory && <span className="article-type">{categoryLabel(category)}</span>}
      {matchType && <span className="match-type">{matchType}</span>}
      <time dateTime={date} aria-label={`Published ${formatListDate(date)}`}>{formatListDate(date)}</time>
      {(author || aiAssisted) && <span className="article-author">{aiAssisted ? "By The Liverpool Brief" : "By Denny Regan"}</span>}
      <span className="reading-time">{getReadingTime(body)} min read</span>
      {showColumn && <ReganOnFootballLabel article={{ category, tags }} />}
    </p>
  );
}
