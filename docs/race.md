# The championship race

The chart and equivalent table use the same record for each match. The season loader checks the complete ordered league sequence against the existing league archive, including dates, scores, venue and opposition. It withholds later games in chronological mode. The two graphs take only league fixtures from the supplied list, so cup results never change the points. The existing points function in lib/league.ts applies the historical scoring system. The remaining match count is the verified schedule length less games played.

No league position was supplied for 28 August 1976. The position graph has a gap, and the display marks that position as unknown. Points are still calculable. The selector, range control and previous and next buttons change the same date. A fragment such as `#league-1976-09-04` restores the selected match on the race view. An unavailable date falls back to the last available league match.

## Work-agent handover

The current collection supports 42 Liverpool league results and 41 recorded position observations. No approved complete rival tables or championship scenarios are loaded. Keep those features absent until review.

For each table supply a complete return **as at the end of the Liverpool match date**. Identify the published source and the source for that season’s regulations. Verify any corrections, changes in tie-breaking rules and points deductions. Preserve the original ordering and make clear when the data was compiled. One reliable table is enough to enable that date alone.

The optional `standings` prop on Race takes `Snapshot[]` from lib/exhibition/race.ts. The editor must first select and approve the data. Place the reviewed array in content/exhibitions/1976-77/tables.json. The separate tables-release.json uses the same four fields as release.json in the [contract](exhibition-contract.md) with the hash of tables.json. These files are manually selected outside the ZIP importer. Only the open race receives verified tables. Chronological mode deliberately excludes all rival returns and free-text scenarios to prevent spoilers. A missing release leaves these features hidden.

- Supply `season` (YYYY-YY), `date` (YYYY-MM-DD), `source` and `rulesSource` (HTTPS), `status` (approved), and numeric `pointsForWin`.
- Supply `clubs` in printed order, using club names matching the league archive. Each row has `club`, `played`, `won`, `drawn`, `lost`, `gf`, `ga` and `points`. Counts must be whole, non-negative numbers.
- Optionally supply `permutations` as a list of approved `text` and HTTPS `source` pairs. Only include statements verified for that particular date. Withhold any wording that gives away later results. Preserve the full documentary evidence outside the reader.

The guard accepts one table per selected date in a two-meetings-per-opponent league with the archive’s historical points rule. It uses the first recorded Liverpool win within the visible games to check the supplied points rule, so earlier tables stay hidden. It also checks the number of clubs, win and loss balance, goals balance, draws, row totals and Liverpool’s actual outcomes, goals and position where recorded. The view derives games remaining and games in hand. It never infers tie-breaks, simulates standings or generates permutations from an incomplete fixture list. Exceptional rules, sanctions and dates between Liverpool games require separate review and implementation. Retain the same limitations for later seasons unless their rules and data support a change.
