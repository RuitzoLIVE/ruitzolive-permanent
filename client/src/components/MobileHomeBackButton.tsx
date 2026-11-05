import React from "react";
import { ArrowLeft, Home } from "lucide-react";
import { Link, useLocation } from "wouter";

export function shouldShowMobileHomeBack(pathname: string) {
  return pathname !== "/" && pathname !== "";
}

export default function MobileHomeBackButton() {
  const [location] = useLocation();
  if (!shouldShowMobileHomeBack(location)) return null;

  return (
    <Link className="mobile-home-back" href="/" aria-label="Volver al sitio principal">
      <ArrowLeft size={16} aria-hidden="true" />
      <Home size={15} aria-hidden="true" />
      <span>Inicio</span>
    </Link>
  );
}
