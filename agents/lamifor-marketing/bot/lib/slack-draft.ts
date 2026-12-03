import type { HostContext } from "@grok/agent-sdk";
import {
  formatSlackDraft,
  getPost,
  posts,
  readMediaBytes,
  sentKey,
  todayInTimeZone,
  type CampaignPost,
} from "./campaign.js";

type SlackClient = Awaited<ReturnType<HostContext["slack"]["getClient"]>>;

export type DeliverResult = {
  delivered: boolean;
  skipped: boolean;
  reason?: string;
  postId?: string;
  title?: string;
  channelId?: string;
  messageTs?: string;
};

function draftTarget(): { kind: "user" | "channel"; id: string } | null {
  const channel = process.env.LAMIFOR_MARKETING_SLACK_DRAFT_CHANNEL_ID?.trim();
  if (channel) {
    return { kind: "channel", id: channel };
  }
  const user = process.env.LAMIFOR_MARKETING_SLACK_DRAFT_USER_ID?.trim();
  if (user) {
    return { kind: "user", id: user };
  }
  return null;
}

async function resolveChannelId(client: SlackClient): Promise<string> {
  const target = draftTarget();
  if (target === null) {
    throw new Error(
      "Set LAMIFOR_MARKETING_SLACK_DRAFT_USER_ID (Slack member id U…) or LAMIFOR_MARKETING_SLACK_DRAFT_CHANNEL_ID (C…/G…).",
    );
  }
  if (target.kind === "channel") {
    return target.id;
  }
  const opened = await client.conversations.open({ users: target.id });
  const channelId = opened.channel?.id;
  if (!channelId) {
    throw new Error(`Could not open a DM with Slack user ${target.id}.`);
  }
  return channelId;
}

async function alreadySent(host: HostContext, postId: string): Promise<boolean> {
  const value = await host.kv.get(sentKey(postId));
  return typeof value === "string" && value.length > 0;
}

async function markSent(host: HostContext, postId: string): Promise<void> {
  await host.kv.put(sentKey(postId), new Date().toISOString());
}

async function uploadImage(
  client: SlackClient,
  channelId: string,
  post: CampaignPost,
): Promise<void> {
  if (!post.imagePath) {
    return;
  }
  const bytes = readMediaBytes(post.imagePath);
  const filename = post.imagePath.split("/").pop() ?? "linkedin-image.jpg";
  await client.filesUploadV2({
    channel_id: channelId,
    filename,
    file: bytes,
    initial_comment: `Image for LinkedIn draft \`${post.id}\` — upload this file to the LinkedIn post.`,
  });
}

export async function listCampaignStatus(host: HostContext): Promise<{
  today: string;
  posts: Array<{
    id: string;
    title: string;
    publishOn: string;
    delivered: boolean;
    deliveredAt: string | null;
    due: boolean;
  }>;
}> {
  const today = todayInTimeZone();
  const rows = [];
  for (const post of posts) {
    const deliveredAt = await host.kv.get(sentKey(post.id));
    const delivered = typeof deliveredAt === "string" && deliveredAt.length > 0;
    rows.push({
      id: post.id,
      title: post.title,
      publishOn: post.publishOn,
      delivered,
      deliveredAt: delivered ? String(deliveredAt) : null,
      due: post.publishOn <= today && !delivered,
    });
  }
  return { today, posts: rows };
}

export async function deliverPost(
  host: HostContext,
  postId: string,
  options: { force?: boolean } = {},
): Promise<DeliverResult> {
  const post = getPost(postId);
  if (!post) {
    return { delivered: false, skipped: true, reason: `Unknown post id: ${postId}` };
  }
  if (!options.force && (await alreadySent(host, post.id))) {
    return {
      delivered: false,
      skipped: true,
      reason: "Already delivered",
      postId: post.id,
      title: post.title,
    };
  }

  const client = await host.slack.getClient();
  const channelId = await resolveChannelId(client);
  const posted = await client.chat.postMessage({
    channel: channelId,
    text: formatSlackDraft(post),
    mrkdwn: true,
  });

  try {
    await uploadImage(client, channelId, post);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await client.chat.postMessage({
      channel: channelId,
      text: `Draft text was sent, but image upload failed for \`${post.id}\`: ${message}`,
    });
  }

  await markSent(host, post.id);
  return {
    delivered: true,
    skipped: false,
    postId: post.id,
    title: post.title,
    channelId,
    messageTs: posted.ts,
  };
}

export async function deliverDueDrafts(
  host: HostContext,
  options: { force?: boolean; postId?: string } = {},
): Promise<{ today: string; results: DeliverResult[] }> {
  const today = todayInTimeZone();
  if (options.postId) {
    const result = await deliverPost(host, options.postId, { force: options.force });
    return { today, results: [result] };
  }

  const due = posts.filter((post) => post.publishOn <= today);
  const results: DeliverResult[] = [];
  for (const post of due) {
    results.push(await deliverPost(host, post.id, { force: options.force }));
  }
  if (results.length === 0) {
    results.push({
      delivered: false,
      skipped: true,
      reason: `No posts are due on or before ${today}`,
    });
  }
  return { today, results };
}
