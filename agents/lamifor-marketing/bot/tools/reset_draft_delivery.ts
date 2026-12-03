import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { getPost, sentKey } from "../lib/campaign.js";

export default defineTool({
  description: "Clear the delivered marker for one LinkedIn draft so the schedule can send it again.",
  effect: "write",
  inputSchema: z.object({
    postId: z.string().describe("Post id such as 01-spreadsheet."),
  }),
  dryRunResult: ({ postId }) => ({ reset: false, postId }),
  async execute({ postId }, ctx) {
    if (!getPost(postId)) {
      return { reset: false, postId, reason: "Unknown post id" };
    }
    await ctx.host.kv.delete(sentKey(postId));
    return { reset: true, postId };
  },
});
