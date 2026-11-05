/** @vitest-environment jsdom */
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Router as WouterRouter } from "wouter";
import MobileHomeBackButton, { shouldShowMobileHomeBack } from "./MobileHomeBackButton";

function renderAt(path: string) {
  const hook = () => [path, () => null] as [string, (nextPath: string) => void];
  return render(<WouterRouter hook={hook}><MobileHomeBackButton /></WouterRouter>);
}

describe("MobileHomeBackButton", () => {
  afterEach(cleanup);

  it("stays hidden on the main site", () => {
    expect(shouldShowMobileHomeBack("/")).toBe(false);
    renderAt("/");
    expect(screen.queryByRole("link", { name: "Volver al sitio principal" })).toBeNull();
  });

  it.each(["/ruitzolistening", "/media", "/playlistbyruitzomusic", "/cuenta", "/ruta-futura"]) (
    "covers %s with a home link",
    path => {
      renderAt(path);
      expect(screen.getByRole("link", { name: "Volver al sitio principal" }).getAttribute("href")).toBe("/");
    },
  );
});
