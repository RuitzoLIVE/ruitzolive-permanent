import { describe, expect, it } from "vitest";
import { compressCommunityImage } from "./communityMedia";

describe("compressCommunityImage", () => {
  it("mantiene intactos los GIFs para conservar sus animaciones", async () => {
    const file = new File([new Uint8Array([1, 2, 3])], "animacion.gif", { type: "image/gif" });

    await expect(compressCommunityImage(file)).resolves.toBe(file);
  });

  it("mantiene la imagen original cuando no existe la API de navegador", async () => {
    const file = new File([new Uint8Array([1, 2, 3])], "foto.jpg", { type: "image/jpeg" });

    await expect(compressCommunityImage(file)).resolves.toBe(file);
  });
});
