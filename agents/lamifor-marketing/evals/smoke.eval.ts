import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "Campaign status tool reports the three MCT LinkedIn drafts.",
  async test(t) {
    await t.send("Show campaign status for the Marine Certificate Tracker LinkedIn drafts.");
    t.succeeded();
    t.calledTool("get_campaign_status");
  },
});
