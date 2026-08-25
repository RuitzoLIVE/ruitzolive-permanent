import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BrandMark, { BRAND_MARK_URL } from "./BrandMark";

describe("BrandMark", () => {
  it("uses the persistent storage asset and keeps a visible fallback in its markup", () => {
    const markup = renderToStaticMarkup(<BrandMark />);

    expect(BRAND_MARK_URL).toBe("/manus-storage/ruitzolive-mark_01ae0e9b.png");
    expect(markup).toContain(`src="${BRAND_MARK_URL}"`);
    expect(markup).toContain('loading="eager"');
    expect(markup).toContain('fetchPriority="high"');
    expect(markup).toContain("brand__mark-fallback");
    expect(markup).toContain(">RZ<");
  });
});
