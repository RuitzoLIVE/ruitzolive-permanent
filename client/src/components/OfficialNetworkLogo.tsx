import React from "react";

/** Trazado del icono oficial publicado en el centro de recursos de marca de Carrd. */
const CARRD_ICON_PATH = "M661.2,613.1L401.1,738c-1.6,0.8-3.4,1.2-5.2,1.2c-2.2,0-4.4-0.6-6.4-1.8c-3.5-2.2-5.6-6-5.6-10.2V603.5 l-140.5-58.8c-4.5-1.9-7.4-6.2-7.4-11.1V208.8c0-4.1,2.1-8,5.6-10.2c3.5-2.2,7.9-2.4,11.6-0.7l270.4,129.8l127.3-61.1 c3.7-1.8,8.1-1.5,11.6,0.7c3.5,2.2,5.6,6,5.6,10.2v324.8C668,606.9,665.4,611.1,661.2,613.1z M260,227.9v297.7l123.9,51.9v-59.8 L306,486.3c-6.1-2.5-9.1-9.5-6.7-15.6c2.5-6.2,9.5-9.1,15.6-6.7l69,27.8v-49.1L306,411.3c-6.1-2.5-9.1-9.5-6.7-15.6 c2.5-6.2,9.5-9.1,15.6-6.7l69,27.8v-14.3c0-4.6,2.6-8.8,6.8-10.8l17.8-8.6l-103.1-46.9c-6-2.7-8.7-9.9-6-15.9s9.9-8.7,15.9-6 l121.3,55.3l59.1-28.4L260,227.9z M644,296.6L407.9,410v24.3c0,0,0,0,0,0.1v74.9c0,0,0,0,0,0.1v198.8L644,594.7V296.6z M453,451.8 l135.3-65.4c6-2.9,13.1-0.4,16,5.6s0.4,13.2-5.6,16l-135.3,65.4c-1.7,0.8-3.5,1.2-5.2,1.2c-4.5,0-8.7-2.5-10.8-6.8 C444.6,461.9,447.1,454.7,453,451.8z M453,526.8l135.3-65.4c6-2.9,13.1-0.4,16,5.6s0.4,13.2-5.6,16l-135.3,65.4 c-1.7,0.8-3.5,1.2-5.2,1.2c-4.5,0-8.7-2.5-10.8-6.8C444.6,536.8,447.1,529.7,453,526.8z M453,601.7l135.3-65.4 c6-2.9,13.1-0.4,16,5.6s0.4,13.2-5.6,16l-135.3,65.4c-1.7,0.8-3.5,1.2-5.2,1.2c-4.5,0-8.7-2.5-10.8-6.8 C444.6,611.8,447.1,604.6,453,601.7z M448,881.3c-239.4,0-433.4-194-433.4-433.3S208.6,14.7,448,14.7s433.4,194,433.4,433.3S687.4,881.3,448,881.3z";

export type OfficialNetwork = "Beacons" | "Carrd";

type OfficialNetworkLogoProps = {
  network: OfficialNetwork;
  size?: number;
  className?: string;
};

/**
 * Símbolos oficiales: Beacons se toma del SVG inline de su web oficial y
 * Carrd usa el SVG publicado en su centro oficial de recursos de marca. Ambos
 * van dentro del código para que nunca dependan de una descarga.
 */
export default function OfficialNetworkLogo({ network, size = 18, className }: OfficialNetworkLogoProps) {
  const classes = ["official-network-logo", `official-network-logo--${network.toLowerCase()}`, className].filter(Boolean).join(" ");

  if (network === "Carrd") {
    return (
      <svg className={classes} width={size} height={size} viewBox="0 0 896 896" role="img" aria-label="Carrd" focusable="false">
        <path d={CARRD_ICON_PATH} fill="currentColor" fillRule="evenodd" />
      </svg>
    );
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
