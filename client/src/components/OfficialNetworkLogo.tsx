import React from "react";

export const CARRD_ICON_URL = "/manus-storage/carrd-icon-official_86ebaa5d.svg";

export type OfficialNetwork = "Beacons" | "Carrd";

type OfficialNetworkLogoProps = {
  network: OfficialNetwork;
  size?: number;
  className?: string;
};

/**
 * Símbolos oficiales: Beacons se toma del SVG inline de su web oficial y
 * Carrd usa el SVG publicado en su centro oficial de recursos de marca.
 */
export default function OfficialNetworkLogo({ network, size = 18, className }: OfficialNetworkLogoProps) {
  const classes = ["official-network-logo", `official-network-logo--${network.toLowerCase()}`, className].filter(Boolean).join(" ");

  if (network === "Carrd") {
    return <img className={classes} src={CARRD_ICON_URL} alt="" aria-hidden="true" width={size} height={size} style={{ width: size, height: size }} loading="eager" decoding="async" />;
  }

  return (
    <svg className={classes} width={size} height={size} viewBox="0 0 30 28" role="img" aria-label="Beacons" focusable="false">
      <path d="M10.6289 13.7183C14.4144 13.7183 17.4831 10.6473 17.4831 6.85916C17.4831 3.07095 14.4144 0 10.6289 0C6.84348 0 3.77476 3.07095 3.77476 6.85916C3.77476 10.6473 6.84348 13.7183 10.6289 13.7183Z" fill="currentColor" />
      <path d="M22.9466 9.3444C24.8484 9.3444 26.3902 7.80149 26.3902 5.89823C26.3902 3.99498 24.8484 2.45209 22.9466 2.45209C21.0447 2.45209 19.5029 3.99498 19.5029 5.89823C19.5029 7.80149 21.0447 9.3444 22.9466 9.3444Z" fill="currentColor" />
      <path d="M3.44364 19.5171C5.34551 19.5171 6.88728 17.9743 6.88728 16.0709C6.88728 14.1677 5.34551 12.6248 3.44364 12.6248C1.54177 12.6248 0 14.1677 0 16.0709C0 17.9743 1.54177 19.5171 3.44364 19.5171Z" fill="currentColor" />
      <path d="M22.0857 25.5148C26.0357 25.5148 29.2378 22.3102 29.2378 18.3573C29.2378 14.4045 26.0357 11.1999 22.0857 11.1999C18.1356 11.1999 14.9335 14.4045 14.9335 18.3573C14.9335 22.3102 18.1356 25.5148 22.0857 25.5148Z" fill="currentColor" />
      <path d="M9.8674 28C12.2447 28 14.172 26.0713 14.172 23.6923C14.172 21.3132 12.2447 19.3846 9.8674 19.3846C7.49005 19.3846 5.56284 21.3132 5.56284 23.6923C5.56284 26.0713 7.49005 28 9.8674 28Z" fill="currentColor" />
    </svg>
  );
}
