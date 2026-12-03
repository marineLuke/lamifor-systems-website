import { defineSchedule } from "@grok/agent-sdk/schedules";

/**
 * 10:00 America/Vancouver while the zone offset is UTC-7 (system currently
 * reports America/Vancouver as -0700). Agent SDK cron is UTC-only, so revisit
 * this minute after Pacific daylight-saving changes.
 */
export default defineSchedule({
  cron: "0 17 * * *",
  async run({ callTool }) {
    await callTool("deliver_due_drafts", {});
  },
});
