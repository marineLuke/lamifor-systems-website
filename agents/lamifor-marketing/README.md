# lamifor-marketing

Lives at `agents/lamifor-marketing` in the Lamifor website repo.

Scheduled Agent SDK bot that DMs Luke ready-to-publish LinkedIn drafts for **Marine Certificate Tracker**.

It does **not** post to LinkedIn. It delivers copy (and the Post 1 image) to Slack on a cron, then you paste/publish.

## Campaign (America/Vancouver)

| Post | Date | Theme |
| --- | --- | --- |
| `01-spreadsheet` | 2026-12-03 | Replace fragile certificate spreadsheets |
| `02-workflow` | 2026-12-05 | Enter once → track → report |
| `03-privacy` | 2026-12-09 | Local data, no tracking |

Daily schedule: `0 17 * * *` UTC ≈ **10:00 America/Vancouver** while the zone is UTC−7. Catch-up: any unsent post with `publishOn <= today` is delivered on the next fire.

## Setup

1. Create/connect Slack for this agent:

```bash
npx @grok/agent-sdk login
npx @grok/agent-sdk slack create --dir . --name "Lamifor Marketing"
```

2. Set draft destination (deployment secret or `.env.local`):

- `LAMIFOR_MARKETING_SLACK_DRAFT_USER_ID=U…` **or**
- `LAMIFOR_MARKETING_SLACK_DRAFT_CHANNEL_ID=C…`

3. Deploy from this repo, then DM the bot `Campaign status` or `Force-deliver LinkedIn draft 01-spreadsheet to me now.`

## Local checks

```bash
npx @grok/agent-sdk validate --dir .
npx tsc --noEmit -p .
npx @grok/agent-sdk tool call deliver_due_drafts --dir . --input '{"postId":"01-spreadsheet"}' --dry-run
```

Schedule under `--dev` never auto-fires. Dispatch with:

```bash
curl -X POST http://127.0.0.1:3000/lamifor-marketing/v1/dev/schedules/linkedin-drafts
```
