import { describe, expect, it } from "vitest";
import { primaryNavLinks } from "./Home";

describe("Home mobile navigation", () => {
  it("includes Redes and Estado exactly once", () => {
    expect(primaryNavLinks.filter(link => link.href === "/redes")).toHaveLength(1);
    expect(primaryNavLinks.filter(link => link.href === "/estado")).toHaveLength(1);
    expect(primaryNavLinks.map(link => link.label)).toEqual([
      "Archivo",
      "Sobre Ruitzo",
      "Media",
      "Listening",
      "Redes",
      "Estado",
    ]);
  });
});
