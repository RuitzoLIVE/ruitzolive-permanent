/** @vitest-environment node */
import { describe, expect, it } from "vitest";

describe("GIPHY API key", () => {
  it("permite una consulta mínima de búsqueda sin revelar la clave", async () => {
    const apiKey = process.env.VITE_GIPHY_API_KEY;
    expect(apiKey, "VITE_GIPHY_API_KEY no está configurada").toBeTruthy();

    const url = new URL("https://api.giphy.com/v1/gifs/search");
    url.searchParams.set("api_key", apiKey as string);
    url.searchParams.set("q", "hello");
    url.searchParams.set("limit", "1");
    url.searchParams.set("rating", "pg-13");
    url.searchParams.set("lang", "es");

    const response = await fetch(url);
    expect(response.ok, `GIPHY respondió con HTTP ${response.status}`).toBe(true);

    const payload = (await response.json()) as { data?: unknown };
    expect(Array.isArray(payload.data)).toBe(true);
  }, 15_000);
});
