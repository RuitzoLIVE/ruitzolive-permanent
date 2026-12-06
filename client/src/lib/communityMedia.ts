export type CommunityMediaType = "image" | "gif" | "video";

export type CommunityMedia = {
  type: CommunityMediaType;
  key: string;
  url: string;
  name: string;
  mimeType: "image/png" | "image/jpeg" | "image/webp" | "image/gif" | "video/mp4" | "video/webm";
  size: number;
};

export const COMMUNITY_MEDIA_ACCEPT = "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm";
export const COMMUNITY_MEDIA_MAX_BYTES = {
  image: 8 * 1024 * 1024,
  gif: 8 * 1024 * 1024,
  video: 25 * 1024 * 1024,
} as const;

const allowed = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "video/mp4", "video/webm"]);

export function getCommunityMediaType(file: File): CommunityMediaType | null {
  if (file.type === "image/gif") return "gif";
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  return null;
}

export function validateCommunityMediaFile(file: File) {
  const type = getCommunityMediaType(file);
  if (!type || !allowed.has(file.type)) throw new Error("Solo se permiten PNG, JPG, WebP, GIF, MP4 o WebM.");
  if (file.size > COMMUNITY_MEDIA_MAX_BYTES[type]) throw new Error(type === "video" ? "El video no puede superar 25 MB." : "La imagen o GIF no puede superar 8 MB.");
  return type;
}

export async function uploadCommunityMedia(file: File): Promise<CommunityMedia> {
  validateCommunityMediaFile(file);
  const response = await fetch("/api/community/media", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": file.type, "X-File-Name": encodeURIComponent(file.name) },
    body: file,
  });
  const payload = await response.json().catch(() => ({})) as { error?: string } & Partial<CommunityMedia>;
  if (!response.ok || !payload.url || !payload.key || !payload.type || !payload.mimeType || !payload.name || !payload.size) {
    throw new Error(payload.error === "AUTHENTICATION_REQUIRED" ? "Inicia sesión para adjuntar multimedia." : payload.error === "MEDIA_TOO_LARGE" ? "El archivo supera el límite permitido." : payload.error === "MEDIA_SIGNATURE_INVALID" ? "El contenido del archivo no coincide con su tipo." : "No se pudo subir el archivo multimedia.");
  }
  return payload as CommunityMedia;
}
