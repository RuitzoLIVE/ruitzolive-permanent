import React from "react";

export const BRAND_MARK_URL = "/manus-storage/ruitzolive-mark_01ae0e9b.png";

type BrandMarkProps = {
  className?: string;
};

/** Marca decorativa con reserva visible si el recurso remoto no puede cargarse. */
export default function BrandMark({ className }: BrandMarkProps) {
  const classes = ["brand__mark", className].filter(Boolean).join(" ");

  return (
    <span className={classes} aria-hidden="true">
      <span className="brand__mark-fallback">RZ</span>
      <img
        src={BRAND_MARK_URL}
        alt=""
        loading="eager"
        fetchPriority="high"
        decoding="async"
        onError={event => {
          event.currentTarget.hidden = true;
        }}
      />
    </span>
  );
}
