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

type UploadResponse = { error?: string } & Partial<CommunityMedia>;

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

const COMPRESSIBLE_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

function compressedFileName(name: string, mimeType: string) {
  const extension = mimeType === "image/webp" ? "webp" : mimeType === "image/jpeg" ? "jpg" : "png";
  return `${name.replace(/\.[^.]+$/, "") || "imagen"}.${extension}`;
}

/** Re-encodes static images in the browser, keeping the original if compression is unavailable or ineffective. */
export async function compressCommunityImage(file: File): Promise<File> {
  if (!COMPRESSIBLE_IMAGE_TYPES.has(file.type) || typeof window === "undefined" || typeof createImageBitmap !== "function") return file;

  let bitmap: ImageBitmap | undefined;
  try {
    bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0);
    const outputType = file.type === "image/png" ? "image/webp" : file.type;
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, outputType, 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], compressedFileName(file.name, outputType), { type: outputType, lastModified: file.lastModified });
  } catch {
    return file;
  } finally {
    bitmap?.close();
  }
}

function uploadError(payload: UploadResponse) {
  return payload.error === "AUTHENTICATION_REQUIRED"
    ? "Inicia sesión para adjuntar multimedia."
    : payload.error === "MEDIA_TOO_LARGE"
      ? "El archivo supera el límite permitido."
      : payload.error === "MEDIA_SIGNATURE_INVALID"
        ? "El contenido del archivo no coincide con su tipo."
        : "No se pudo subir el archivo multimedia.";
}

export function uploadCommunityMedia(file: File, onProgress?: (progress: number) => void): Promise<CommunityMedia> {
  validateCommunityMediaFile(file);
  onProgress?.(0);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/community/media");
    xhr.withCredentials = true;
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("X-File-Name", encodeURIComponent(file.name));
    xhr.upload.addEventListener("progress", event => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    });
    xhr.addEventListener("load", () => {
      let payload: UploadResponse = {};
      try { payload = JSON.parse(xhr.responseText || "{}"); } catch { /* response is handled as a generic upload error */ }
      if (xhr.status < 200 || xhr.status >= 300 || !payload.url || !payload.key || !payload.type || !payload.mimeType || !payload.name || !payload.size) {
        reject(new Error(uploadError(payload)));
        return;
      }
      onProgress?.(100);
      resolve(payload as CommunityMedia);
    });
    xhr.addEventListener("error", () => reject(new Error("No se pudo conectar con el almacenamiento multimedia.")));
    xhr.addEventListener("abort", () => reject(new Error("La subida multimedia fue cancelada.")));
    xhr.send(file);
  });
}
