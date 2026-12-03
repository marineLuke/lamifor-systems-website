import { slackChannel } from "@grok/agent-sdk/channels/slack";

export default slackChannel({
  envPrefix: "LAMIFOR_MARKETING",
  suggestedPrompts: [
    {
      title: "Campaign status",
      message: "Show campaign status for the Marine Certificate Tracker LinkedIn drafts.",
    },
    {
      title: "Send due drafts now",
      message: "Deliver any due LinkedIn drafts to me in Slack now.",
    },
    {
      title: "Force post 1",
      message: "Force-deliver LinkedIn draft 01-spreadsheet to me now.",
    },
  ],
});
