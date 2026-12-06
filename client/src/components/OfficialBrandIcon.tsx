import React from "react";
import {
  siBluesky,
  siDiscord,
  siFacebook,
  siGoogle,
  siInstagram,
  siKick,
  siLinktree,
  siMastodon,
  siSpotify,
  siTiktok,
  siTwitch,
  siYoutube,
  siX,
} from "simple-icons";

export const officialBrandIcons = {
  Bluesky: siBluesky,
  Discord: siDiscord,
  Facebook: siFacebook,
  Google: siGoogle,
  Instagram: siInstagram,
  Kick: siKick,
  Linktree: siLinktree,
  Mastodon: siMastodon,
  Spotify: siSpotify,
  TikTok: siTiktok,
  Twitch: siTwitch,
  YouTube: siYoutube,
  X: siX,
} as const;

export type OfficialBrand = keyof typeof officialBrandIcons;

type OfficialBrandIconProps = {
  brand: OfficialBrand;
  size?: number;
  className?: string;
  decorative?: boolean;
};

/**
 * Renderiza el glifo vectorial de la marca desde simple-icons.
 * No dibuja logotipos inventados ni altera el path del proveedor.
 */
export default function OfficialBrandIcon({ brand, size = 18, className, decorative = true }: OfficialBrandIconProps) {
  const icon = officialBrandIcons[brand];
  const classes = ["official-brand-icon", className].filter(Boolean).join(" ");

  return (
    <svg
      className={classes}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : brand}
      aria-hidden={decorative ? "true" : undefined}
      focusable="false"
    >
      <path d={icon.path} fill="currentColor" />
    </svg>
  );
}
