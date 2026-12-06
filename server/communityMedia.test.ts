import { describe, expect, it } from "vitest";
import { normalizeCommunityMedia, validateCommunityMediaBytes } from "./communityMedia";

describe("community media validation", () => {
  it("accepts a PNG only when its binary signature matches the MIME", () => {
    const bytes = Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), Buffer.from("payload")]);
    const result = validateCommunityMediaBytes(bytes, "image/png", "mi foto.png");
    expect(result.type).toBe("image");
    expect(result.mimeType).toBe("image/png");
    expect(result.key).toMatch(/^community-media\/[A-Za-z0-9._-]+\.png$/);
  });

  it("rejects renamed or unsupported files", () => {
    expect(() => validateCommunityMediaBytes(Buffer.from("not-a-png"), "image/png", "foto.png")).toThrow("MEDIA_SIGNATURE_INVALID");
    expect(() => validateCommunityMediaBytes(Buffer.from("video"), "application/octet-stream", "archivo.bin")).toThrow("MEDIA_TYPE_NOT_ALLOWED");
  });

  it("accepts only an internally generated CDN reference", () => {
    const key = "community-media/12345678-1234-4234-8234-123456789abc-foto.png_abcdef12.png";
    expect(normalizeCommunityMedia({ type: "image", key, url: `/manus-storage/${key}`, name: "foto.png", mimeType: "image/png", size: 120 })).toMatchObject({ type: "image", url: `/manus-storage/${key}` });
    expect(() => normalizeCommunityMedia({ type: "image", key, url: "https://cdn.example.test/foto.png", name: "foto.png", mimeType: "image/png", size: 120 })).toThrow("MEDIA_REFERENCE_INVALID");
  });
});
