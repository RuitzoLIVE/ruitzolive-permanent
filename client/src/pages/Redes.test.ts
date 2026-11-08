import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { socialCounterBrandIcons, socialCounters, socialPlatforms } from "@/components/SocialCounters";
import SocialCounters from "@/components/SocialCounters";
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

  it("assigns official network marks to Beacons and Carrd", () => {
    expect(networkOptions.find(option => option.name === "Beacons")?.networkLogo).toBe("Beacons");
    expect(networkOptions.find(option => option.name === "Carrd")?.networkLogo).toBe("Carrd");
  });
});

describe("Social counters", () => {
  it("uses confirmed identifiers and only renders embeds verified to show profile data", () => {
    expect(socialCounters).toHaveLength(6);
    expect(socialCounters.map(counter => counter.profile)).toEqual([
      "@ruitzolive",
      "@ruitzolive",
      "RuitzoLIVE",
      "ruitzolive.bsky.social",
      "Ruitzo",
      "RuitzoLIVE",
    ]);
    expect(socialCounters.find(counter => counter.platform === "Instagram")?.embedUrl).toBe("https://livecounts.nl/instagram-realtime/embed/?u=ruitzolive");
    expect(socialCounters.find(counter => counter.platform === "TikTok")?.embedUrl).toBe("https://livecounts.io/embed/tiktok-live-follower-counter/ruitzolive");
    expect(socialCounters.find(counter => counter.platform === "Facebook")?.embedUrl).toBe("https://livecounts.nl/facebook-realtime/embed/?u=RuitzoLIVE");
    expect(socialCounters.find(counter => counter.platform === "Bluesky")?.embedUrl).toBe("https://livecounts.nl/bsky-realtime/embed/?c=ruitzolive.bsky.social");
    expect(socialCounters.find(counter => counter.platform === "Twitch")?.embedUrl).toBe("https://livecounts.io/embed/twitch-live-follower-counter/ruitzolive");
  });

  it("uses the verified Livecounts.io embed at the provider's compact documented height", () => {
    const youtube = socialCounters.find(counter => counter.platform === "YouTube");
    expect(youtube?.embedUrl).toBe("https://livecounts.io/embed/youtube-live-subscriber-counter/UCKSRe8PvUZ0Q4zbV-CgrExQ");
    expect(youtube?.sourceUrl).toBe("https://livecounts.io/youtube-live-subscriber-counter/UCKSRe8PvUZ0Q4zbV-CgrExQ");
    expect(youtube?.embedHeight).toBe(80);
    expect(youtube?.profile).toBe("Ruitzo");
  });

  it("uses the verified Bluesky profile embed at its documented height", () => {
    const bluesky = socialCounters.find(counter => counter.platform === "Bluesky");
    expect(bluesky?.profile).toBe("ruitzolive.bsky.social");
    expect(bluesky?.embedHeight).toBe(80);
    expect(bluesky?.sourceUrl).toBe("https://livecounts.nl/bsky-realtime/?c=ruitzolive.bsky.social");
  });

  it("uses the verified Twitch embed at the provider's compact height", () => {
    const twitch = socialCounters.find(counter => counter.platform === "Twitch");
    expect(twitch?.profile).toBe("RuitzoLIVE");
    expect(twitch?.embedHeight).toBe(80);
    expect(twitch?.sourceUrl).toBe("https://livecounts.io/twitch-live-follower-counter/ruitzolive");
  });

  it("uses the verified TikTok embed at the provider's compact height", () => {
    const tiktok = socialCounters.find(counter => counter.platform === "TikTok");
    expect(tiktok?.profile).toBe("@ruitzolive");
    expect(tiktok?.embedHeight).toBe(80);
    expect(tiktok?.sourceUrl).toBe("https://livecounts.io/tiktok-live-follower-counter/ruitzolive");
  });

  it("keeps an attributed source link for every counter and never represents an error as a zero ficticio", () => {
    expect(socialCounters.every(counter => counter.sourceUrl.startsWith("https://livecounts.nl/") || counter.sourceUrl.startsWith("https://livecounts.io/"))).toBe(true);
    expect(socialCounters.every(counter => counter.profile !== "0" && counter.profile !== "undefined")).toBe(true);
  });

  it("uses a verified vector brand mark for each platform without relying on imagery alone", () => {
    expect(Object.keys(socialCounterBrandIcons)).toEqual([...socialPlatforms]);
    expect(Object.values(socialCounterBrandIcons).every(icon => icon.path.length > 0 && icon.hex.length > 0)).toBe(true);

    const markup = renderToStaticMarkup(React.createElement(SocialCounters));
    expect(markup.match(/counter-card__platform-icon/g)).toHaveLength(socialCounters.length);
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain("Instagram");
    expect(markup).toContain("Bluesky");
  });

  it("wraps third-party widgets in the site's own editorial frame without altering their iframe source", () => {
    const markup = renderToStaticMarkup(React.createElement(SocialCounters));

    expect(markup.match(/class="counter-card__embed-shell[^"]*"/g)).toHaveLength(socialCounters.length);
    expect(markup).toContain("Lectura externa");
    expect(markup.match(/Sin contador verificable/g)).toBeNull();
    expect(markup).not.toContain("No mostramos una cifra hasta disponer de una fuente externa");
    expect(markup).toContain('sandbox="allow-scripts allow-same-origin"');
  });

  it("defines a responsive editorial shell around embeds instead of styling cross-origin documents", () => {
    const css = readFileSync(new URL("../index.css", import.meta.url), "utf8");

    expect(css).toContain(".counter-card__embed-shell");
    expect(css).toContain("isolation: isolate");
    expect(css).toContain(".counter-card__embed-label");
    expect(css).toContain(".counter-card__platform-icon");
    expect(css).toContain("@media (max-width: 680px)");
  });
});
