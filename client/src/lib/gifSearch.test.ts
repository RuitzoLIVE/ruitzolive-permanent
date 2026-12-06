import { describe, expect, it } from "vitest";
import { mapKlipyResults } from "./gifSearch";

const klipyFile = (base: string, extension: "webp" | "gif") => ({
  url: `https://static.klipy.com/assets/${base}.${extension}`,
  width: 220,
  height: 220,
  size: 1234,
});

describe("mapKlipyResults", () => {
  it("lee las URLs anidadas de WebP en la estructura real de KLIPY", () => {
    const [gif] = mapKlipyResults({
      result: true,
      data: {
        data: [{
          id: 4551195970372378,
          slug: "greetings-PSr--kAxktsGCO",
          title: "Greetings",
          file: {
            sm: { webp: klipyFile("preview", "webp") },
            md: { webp: klipyFile("media", "webp") },
          },
        }],
      },
    });

    expect(gif).toMatchObject({
      id: "greetings-PSr--kAxktsGCO",
      provider: "klipy",
      previewUrl: "https://static.klipy.com/assets/preview.webp",
      mediaUrl: "https://static.klipy.com/assets/media.webp",
      attributionUrl: "https://klipy.com/gifs/greetings-PSr--kAxktsGCO",
    });
  });

  it("usa GIF como respaldo cuando falta WebP", () => {
    const [gif] = mapKlipyResults({
      data: {
        data: [{
          id: 12,
          title: "Fallback",
          file: {
            sm: { gif: klipyFile("small", "gif") },
            md: { gif: klipyFile("medium", "gif") },
          },
        }],
      },
    });

    expect(gif?.previewUrl).toBe("https://static.klipy.com/assets/small.gif");
    expect(gif?.mediaUrl).toBe("https://static.klipy.com/assets/medium.gif");
    expect(gif?.id).toBe("12");
  });

  it("descarta resultados incompletos o con URLs fuera de KLIPY", () => {
    const results = mapKlipyResults({
      data: {
        data: [
          { id: 1, file: { sm: { webp: klipyFile("ok", "webp") }, md: { webp: klipyFile("ok-full", "webp") } } },
          { id: 2, file: { sm: { webp: { url: "https://example.com/preview.webp" } }, md: { webp: klipyFile("media", "webp") } } },
          { id: 3, file: { md: { webp: klipyFile("media-only", "webp") } } },
        ],
      },
    });

    expect(results).toHaveLength(1);
    expect(results[0]?.id).toBe("1");
  });
});
