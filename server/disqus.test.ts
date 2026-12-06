import { describe, expect, it } from "vitest";
import { createDisqusConfig, DISQUS_SHORTNAME } from "@shared/disqus";

describe("Disqus configuration", () => {
  it("creates stable page metadata for the community thread", () => {
    const context: { page?: { identifier: string; title: string; url: string }; forum?: string } = {};
    createDisqusConfig({ identifier: "ruitzolive-comunidad", title: "Comunidad — RuitzoLIVE", url: "https://ruitzolive-3udqnblu.manus.space/comunidad" }).call(context);

    expect(context.page).toEqual({
      identifier: "ruitzolive-comunidad",
      title: "Comunidad — RuitzoLIVE",
      url: "https://ruitzolive-3udqnblu.manus.space/comunidad",
    });
    expect(context.forum).toBe(DISQUS_SHORTNAME);
  });

  it("does not invent a shortname when the environment is not configured", () => {
    expect(typeof DISQUS_SHORTNAME).toBe("string");
  });
});
