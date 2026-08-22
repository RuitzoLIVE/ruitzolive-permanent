import { describe, expect, it } from "vitest";
import { socialCounters } from "@/components/SocialCounters";
import { networkOptions } from "./Redes";

describe("Redes directory", () => {
  it("includes the four requested destinations and marks guns.lol as recommended", () => {
    expect(networkOptions).toHaveLength(6);
    expect(networkOptions.map(option => option.url)).toEqual([
      "https://guns.lol/ruitzolive",
      "https://linktr.ee/RuitzoLIVE",
      "https://beacons.ai/ruitzolive",
      "https://ruitzolive.carrd.co/",
      "https://discord.com/",
      "https://open.spotify.com/",
    ]);
    expect(networkOptions.find(option => option.recommended)?.name).toBe("guns.lol");
  });
});

describe("Social counters", () => {
  it("uses the confirmed RuitzoLIVE identifiers and public livecounts embeds", () => {
    expect(socialCounters).toHaveLength(5);
    expect(socialCounters.map(counter => counter.profile)).toEqual([
      "@ruitzolive",
      "@ruitzolive",
      "RuitzoLIVE",
      "UCKSRe8PvUZ0Q4zbV-CgrExQ",
      "RuitzoLIVE",
    ]);
    expect(socialCounters.slice(0, 4).every(counter => counter.embedUrl?.startsWith("https://livecounts.nl/"))).toBe(true);
    expect(socialCounters.find(counter => counter.platform === "Twitch")?.embedUrl).toBe("https://livecounts.io/embed/twitch-live-follower-counter/ruitzolive");
  });

  it("keeps an attributed source link for every counter and never encodes errors as zero", () => {
    expect(socialCounters.every(counter => counter.sourceUrl.startsWith("https://livecounts.nl/") || counter.sourceUrl.startsWith("https://livecounts.io/"))).toBe(true);
    expect(socialCounters.every(counter => !counter.sourceUrl.includes("0"))).toBe(true);
  });
});
