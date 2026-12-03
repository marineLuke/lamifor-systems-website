import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));

export type CampaignPost = {
  id: string;
  title: string;
  publishOn: string;
  product: "marine-certificate-tracker";
  linkedinBody: string;
  imagePath: string | null;
  imageNote: string | null;
};

export const TIME_ZONE = "America/Vancouver";

export const posts: CampaignPost[] = [
  {
    id: "01-spreadsheet",
    title: "Replace the spreadsheet",
    publishOn: "2026-12-03",
    product: "marine-certificate-tracker",
    imagePath: "content/media/mct-post1-replace-spreadsheet.jpg",
    imageNote: "Attach content/media/mct-post1-replace-spreadsheet.jpg as the LinkedIn image.",
    linkedinBody: `Most vessel certificate systems are still a spreadsheet, a few folders, and hope.

That works until a macro breaks, someone edits the wrong copy, or a renewal date is sitting in a column nobody checked.

Marine Certificate Tracker was built for that exact failure mode: guided certificate entry, automatic expiry tracking, reminders, attached docs, and reports you can generate when survey prep starts — without rebuilding everything by hand.

Built for vessel owners, marine engineers, fleet managers, and technical supers.

iOS and Android: https://lamiforsystems.com/certificate-tracker

#MarineEngineering #ShipManagement #FleetOperations #Maritime`,
  },
  {
    id: "02-workflow",
    title: "Enter once, track, report",
    publishOn: "2026-12-05",
    product: "marine-certificate-tracker",
    imagePath: null,
    imageNote: null,
    linkedinBody: `Certificate admin should not depend on who still understands the spreadsheet.

In Marine Certificate Tracker the workflow is simple:

1. Enter the vessel and certificate once
2. Let the app track expiry, status, and reminders
3. Generate certificate reports and service packs when you need them

Supporting documents stay with the record. Service-provider details stay with the work. Handover packages exist so a vessel record can move without being rebuilt from scratch.

If your current system is "email me the latest Excel," this is the replacement.

https://lamiforsystems.com/certificate-tracker

#Maritime #TechnicalSuperintendent #VesselOperations`,
  },
  {
    id: "03-privacy",
    title: "Local records, no tracking",
    publishOn: "2026-12-09",
    product: "marine-certificate-tracker",
    imagePath: null,
    imageNote: null,
    linkedinBody: `One thing I care about with operational software: it should not create another compliance risk.

Marine Certificate Tracker stores vessel and certificate data locally on the device. No account required. No ads. No tracking. Lamifor Systems does not receive your operational records.

It is an organizational tool for certificate status, reminders, reports, and service packs — with the user still responsible for statutory verification.

If you manage certificates across vessels and are tired of fragile shared files, take a look:

https://lamiforsystems.com/certificate-tracker

#MarineIndustry #ShipOps #Compliance`,
  },
];

export function todayInTimeZone(now = new Date(), timeZone = TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function getPost(id: string): CampaignPost | undefined {
  return posts.find((post) => post.id === id);
}

export function sentKey(postId: string): string {
  return `linkedin_draft_sent:${postId}`;
}

export function resolveMediaPath(relativePath: string): string {
  return path.join(projectRoot, relativePath);
}

export function readMediaBytes(relativePath: string): Buffer {
  return readFileSync(resolveMediaPath(relativePath));
}

export function formatSlackDraft(post: CampaignPost): string {
  const imageLine = post.imageNote ? `\n*Image:* ${post.imageNote}\n` : "\n*Image:* none for this post\n";
  return [
    `*LinkedIn draft ready — ${post.title}*`,
    `Post id: \`${post.id}\``,
    `Scheduled for: ${post.publishOn} (${TIME_ZONE})`,
    `Product: Marine Certificate Tracker`,
    imageLine,
    "Copy everything inside the fence into LinkedIn, then publish:",
    "```",
    post.linkedinBody,
    "```",
    "_Reply `mark published " + post.id + "` after you post, or ignore — the bot already marks this draft as delivered._",
  ].join("\n");
}
