import crypto from "node:crypto";
import { storagePut } from "./storage";

export const COMMUNITY_MEDIA_LIMITS = {
  image: 8 * 1024 * 1024,
  gif: 8 * 1024 * 1024,
  video: 25 * 1024 * 1024,
  request: 26 * 1024 * 1024,
} as const;

const MIME_CONFIG = {
  "image/png": { type: "image", extension: "png" },
  "image/jpeg": { type: "image", extension: "jpg" },
  "image/webp": { type: "image", extension: "webp" },
  "image/gif": { type: "gif", extension: "gif" },
  "video/mp4": { type: "video", extension: "mp4" },
  "video/webm": { type: "video", extension: "webm" },
} as const;

type AllowedMime = keyof typeof MIME_CONFIG;
export type CommunityMediaType = "image" | "gif" | "video";

export type CommunityMediaInput = {
  type: CommunityMediaType;
  key: string;
  url: string;
  name: string;
  mimeType: AllowedMime;
  size: number;
};

function hasSignature(bytes: Buffer, mimeType: AllowedMime) {
  if (mimeType === "image/png") return bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
  if (mimeType === "image/jpeg") return bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  if (mimeType === "image/webp") return bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
  if (mimeType === "image/gif") return bytes.subarray(0, 6).toString("ascii") === "GIF87a" || bytes.subarray(0, 6).toString("ascii") === "GIF89a";
  if (mimeType === "video/mp4") return bytes.subarray(4, 8).toString("ascii") === "ftyp";
  return bytes.subarray(0, 4).equals(Buffer.from("1a45dfa3", "hex"));
}

export function sanitizeMediaName(value: string) {
  const fallback = "archivo";
  const normalized = value.normalize("NFKC").replace(/[\\/\0-\x1f\x7f]/g, "").trim();
  return (normalized || fallback).slice(0, 120);
}

export function validateCommunityMediaBytes(bytes: Buffer, mimeHeader: string, fileName: string) {
  const mimeType = mimeHeader.trim().toLowerCase() as AllowedMime;
  const config = MIME_CONFIG[mimeType];
  if (!config) throw new Error("MEDIA_TYPE_NOT_ALLOWED");
  const limit = config.type === "video" ? COMMUNITY_MEDIA_LIMITS.video : config.type === "gif" ? COMMUNITY_MEDIA_LIMITS.gif : COMMUNITY_MEDIA_LIMITS.image;
  if (!bytes.length || bytes.length > limit) throw new Error("MEDIA_TOO_LARGE");
  if (!hasSignature(bytes, mimeType)) throw new Error("MEDIA_SIGNATURE_INVALID");
  const safeName = sanitizeMediaName(fileName);
  const key = `community-media/${crypto.randomUUID()}-${safeName.replace(/[^A-Za-z0-9._-]/g, "_")}.${config.extension}`;
  return { type: config.type as CommunityMediaType, key, name: safeName, mimeType, size: bytes.length };
}

export async function uploadCommunityMedia(bytes: Buffer, mimeHeader: string, fileName: string) {
  const validated = validateCommunityMediaBytes(bytes, mimeHeader, fileName);
  const uploaded = await storagePut(validated.key, bytes, validated.mimeType);
  return { ...validated, key: uploaded.key, url: uploaded.url } satisfies CommunityMediaInput;
}

export function normalizeCommunityMedia(media: CommunityMediaInput | null | undefined): CommunityMediaInput | null {
  if (!media) return null;
  const mimeType = media.mimeType as AllowedMime;
  const config = MIME_CONFIG[mimeType];
  const expectedType = config?.type;
  const key = media.key.trim();
  const url = media.url.trim();
  const name = sanitizeMediaName(media.name);
  if (!config || media.type !== expectedType || !Number.isInteger(media.size) || media.size < 1 || media.size > (expectedType === "video" ? COMMUNITY_MEDIA_LIMITS.video : COMMUNITY_MEDIA_LIMITS.image) || !/^community-media\/[A-Za-z0-9._-]{20,255}$/.test(key) || url !== `/manus-storage/${key}` || name.length > 120) {
    throw new Error("MEDIA_REFERENCE_INVALID");
  }
  return { type: media.type, key, url, name, mimeType, size: media.size };
}
