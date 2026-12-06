/** @vitest-environment node */
import { describe, expect, it } from "vitest";

describe("KLIPY API key", () => {
  it("permite una consulta mínima de GIFs sin revelar la clave", async () => {
    const apiKey = process.env.VITE_KLIPY_API_KEY;
    expect(apiKey, "VITE_KLIPY_API_KEY no está configurada").toBeTruthy();

    const url = new URL(
      `https://api.klipy.com/api/v1/${encodeURIComponent(apiKey as string)}/gifs/search`,
    );
    url.searchParams.set("page", "1");
    url.searchParams.set("per_page", "1");
    url.searchParams.set("q", "hello");
    url.searchParams.set("customer_id", "ruitzolive-key-validation");

    const response = await fetch(url);
    expect(response.ok, `KLIPY respondió con HTTP ${response.status}`).toBe(true);

    const payload = (await response.json()) as { result?: unknown; data?: { data?: unknown } };
    expect(payload.result).toBe(true);
    expect(Array.isArray(payload.data?.data)).toBe(true);
  }, 15_000);
});
