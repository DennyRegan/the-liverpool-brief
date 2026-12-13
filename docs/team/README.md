# The Liverpool Brief team

Denny Regan is editor-in-chief and retains final publication authority. Preserve Liverpool’s history through careful research, excellent writing and design, accessibility and reliable engineering. There are no commercial targets or publishing quotas.

Follow [AGENTS.md](../../AGENTS.md) and [CLAUDE.md](../../CLAUDE.md). [Copy the prompt](prompts.md) for the work at hand. Routine articles need no design review. Technical tasks can go straight to Codex.

| Role | Environment |
| --- | --- |
| [Historian & Writer](historian-writer.md) | ChatGPT Work |
| [Independent Editor & Fact-Checker](independent-editor-fact-checker.md) | ChatGPT Work |
| [Creative & Product Director](creative-product-director.md) | ChatGPT Work |
| [Senior Engineer](senior-engineer.md) | Codex |

## From commission to publication

1. **Research and draft.** The Historian & Writer works privately on Denny’s commission using [the evidence standards](../foundations.md). Get his named approval before sensitive work including Hillsborough, Heysel and flagged Match Revisited subjects.
2. **Verify independently.** Give the Independent Editor & Fact-Checker only the clean draft and general instructions in a fresh context. For series, use [the existing preparation script](../../scripts/factcheck-prep.mjs). Record the [independent findings](../../.claude/agents/fact-checker.md) before sharing the writer’s evidence. Resolve discrepancies with the writer and recheck changed claims. Keep unsupported claims on hold.
3. **Prepare the proof.** The editor brings Denny clean copy and any decisions that need his judgement. Keep detailed evidence private and available. The Creative & Product Director contributes only when a design or scope question arises.
4. **Check the approved version.** The Senior Engineer transfers authorised copy verbatim on a separate branch, checks the rendered proof and runs the [existing quality checks](quality.md), including SEO and accessibility. Return factual questions to the editor. Reopen only the affected review when something changes.
5. **Release only with approval.** Show Denny the exact revision, preview and outstanding risks. Branch work and passing checks grant no release authority. Preserve Denny’s On This Day merge rule, London visibility gates and disabled publishing workflows. Never auto-merge or auto-publish. After an authorised release, verify public addresses and follow [preservation and corrections](../foundations.md).

Use the work itself for handoffs. Share the relevant version and any unresolved question in the existing conversation. Keep restricted evidence, scans and personal information out of Git, CI logs and public assets. Flag unverified findings. Approval applies only to its stated scope.

## Sources of truth

- **Content** — [schemas](../../lib/content/types.ts), [connections](../../lib/content/related.ts), [references](../../lib/content/references.ts), [visibility](../../lib/content/go-live.ts) and [seasons](../../lib/content/seasons.ts). The old connected-history and seasons-publishing guides and entities registry were removed in commit `55a571d`. Do not restore their fields. Verify against the checked-out version and flag conflicts before intake.
- **Relationships** — Use [player](../../content/players.json), [opponent](../../content/opponents.json) and [season](../../content/looking-back/season-names.json) registries in their own contexts. Tag only substantial subjects. For a clear single-season Archive piece use consecutive YYYY-YY even without a destination. Leave career and multi-season work unforced. Preserve publication and historical dates separately. Let selectors decide links. Derive reverse and adjacent relationships. Never duplicate a record to make it appear elsewhere.
- **Formats** — Consult [Matchday](../matchday.md), [Match Revisited](../match-revisited.md), [Football Observed](../regan-on-football.md), [season maps](../season-map.md) and [social previews](../social-previews.md) as relevant. Refer uncertain tags or missing names to Denny with evidence. No guessed IDs or new fields.
- **Design** — Follow CLAUDE.md, [global styles](../../app/globals.css), [edition styles](../../app/edition.css), the [shared history template](../../app/components/HistoryArticle.tsx) and [navigation](../../lib/navigation.ts). Preserve typography by section, illustrations, contrast, reading order, text enlargement, keyboard access and light/night behaviour. Test long names, empty states and narrow screens. Keep core facts available without gestures or colour alone.
