import { describe, expect, it } from "vitest";
import { networkOptions } from "./Redes";

describe("Redes directory", () => {
  it("includes the four requested destinations and marks guns.lol as recommended", () => {
    expect(networkOptions).toHaveLength(4);
    expect(networkOptions.map(option => option.url)).toEqual([
      "https://guns.lol/ruitzolive",
      "https://linktr.ee/RuitzoLIVE",
      "https://beacons.ai/ruitzolive",
      "https://ruitzolive.carrd.co/",
    ]);
    expect(networkOptions.find(option => option.recommended)?.name).toBe("guns.lol");
  });
});
