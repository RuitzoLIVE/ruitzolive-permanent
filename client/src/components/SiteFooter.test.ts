import { describe, expect, it } from "vitest";
import { getCopyrightYear } from "./SiteFooter";

describe("getCopyrightYear", () => {
  it("returns the calendar year from the provided date", () => {
    expect(getCopyrightYear(new Date("2026-08-22T00:00:00.000Z"))).toBe(2026);
  });
});
