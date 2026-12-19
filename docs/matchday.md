# Matchday

Matchday is an article category for pieces tied to a single fixture. Opinion is unchanged and stays for pieces not tied to one game. Matchday pieces are ordinary files in `content/articles/liverpool/` at `/articles/[slug]`, and they also appear in Articles > All. The Matchday page (`/matchday`, in the Articles category row next to Opinion) groups them by fixture, newest fixture first.

## Adding a piece

Use one entry in `content/fixtures.json` for each verified competitive first-team game. Keep its ID and `/matches/[id]` URL even when a game moves. Use the exact league opponent name where available. Omit unknown dates, grounds or times. Kick-off requires an ISO timestamp with offset matching the London date. Neutral is a distinct venue. When postponed, remove the kick-off and mark `postponed` until rescheduled.

For new writing, use `category: Matchday`, `fixtureId` and the applicable `matchType`. Keep publication dates separate. Set `aiAssisted: true` on assisted previews and reports for the publication byline and disclosure. Keep drafts outside the site. Check the fixture again before publication. Never first publish a preview after kick-off. Leave a published preview available at its own URL. Only mark `completed: true` after verified full time. Only then add a checked report, with the score in the report alone. The report leads automatically. No scheduled publishing.

Existing inline fixtures remain supported:

```yaml
category: "Matchday"
matchType: "Preview"        # Preview | Report | Opinion on a match
fixture:
  opponent: "Arsenal"
  date: "2026-11-01"        # the match date, not the publication date
  competition: "Premier League"
  venue: "Home"             # Home | Away
```

`date` stays the publication date. For unregistered fixtures, pieces with the same opponent on the same fixture date group together; within a group they run Preview, Report, Opinion on a match. The heading is built from the fixture, home side first ("Liverpool v Arsenal, Premier League, 1 November 2026"; away games read "Arsenal v Liverpool, ...").

## Behaviour notes

- `matchType` and `fixture` are optional. A Matchday piece without a fixture appears under "Other Matchday pieces"; without a type it simply shows no type label.
- A misspelt `matchType`, an incomplete `fixture` or a `venue` other than Home/Away fails the build, like any other invalid frontmatter.
- The homepage keeps its editorial lead. A separate Match Centre invitation follows it.
- Team news (squad updates, injuries, availability) also goes in Matchday; there is no separate Team News category. Such a piece needs no `fixture` or `matchType` and then appears under "Other Matchday pieces".
