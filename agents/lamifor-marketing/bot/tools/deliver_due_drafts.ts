import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { deliverDueDrafts } from "../lib/slack-draft.js";

export default defineTool({
  description:
    "Deliver due Marine Certificate Tracker LinkedIn drafts to Luke via Slack DM or draft channel. Marks each delivered draft in kv so the schedule does not re-send it. Use force to re-send.",
  effect: "idempotent",
  inputSchema: z.object({
    postId: z
      .string()
      .optional()
      .describe("Optional specific post id such as 01-spreadsheet, 02-workflow, or 03-privacy."),
    force: z.boolean().optional().describe("Re-deliver even if already marked sent."),
  }),
  dryRunResult: ({ postId, force }) => ({
    dryRun: true,
    today: null,
    postId: postId ?? null,
    force: force ?? false,
    results: [],
  }),
  async execute({ postId, force }, ctx) {
    return deliverDueDrafts(ctx.host, { postId, force: force ?? false });
  },
});
