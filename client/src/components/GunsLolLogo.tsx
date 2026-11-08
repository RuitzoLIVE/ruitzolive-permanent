import React from "react";

export const GUNS_LOL_LOGO_URL = "/manus-storage/guns-favicon_69e6887c.png";

type GunsLolLogoProps = {
  size?: number;
  className?: string;
};

/** Recurso oficial servido por guns.lol y alojado en el storage del proyecto. */
export default function GunsLolLogo({ size = 18, className }: GunsLolLogoProps) {
  const classes = ["guns-lol-logo", className].filter(Boolean).join(" ");
  return <img className={classes} src={GUNS_LOL_LOGO_URL} alt="" aria-hidden="true" width={size} height={size} style={{ width: size, height: size }} loading="eager" decoding="async" />;
}
