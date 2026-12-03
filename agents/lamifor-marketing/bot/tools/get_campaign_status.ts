import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { listCampaignStatus } from "../lib/slack-draft.js";

export default defineTool({
  description: "Show Marine Certificate Tracker LinkedIn campaign posts, due dates, and delivery status.",
  effect: "read",
  inputSchema: z.object({}),
  async execute(_input, ctx) {
    return listCampaignStatus(ctx.host);
  },
});
