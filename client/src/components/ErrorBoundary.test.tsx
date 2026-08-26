import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorBoundary from "./ErrorBoundary";

describe("ErrorBoundary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("muestra un mensaje seguro y emite una señal sin detalles del error", () => {
    const dispatchEvent = vi.fn();
    vi.stubGlobal("window", { dispatchEvent });
    const boundary = new ErrorBoundary({ children: null });
    boundary.state = ErrorBoundary.getDerivedStateFromError(new Error("correo-privado@example.com"));

    const markup = renderToStaticMarkup(boundary.render());
    boundary.componentDidCatch();

    expect(markup).toContain("Ocurrió un error inesperado.");
    expect(markup).not.toContain("correo-privado@example.com");
    expect(dispatchEvent).toHaveBeenCalled();
    expect((dispatchEvent.mock.calls[0][0] as CustomEvent).detail).toEqual({ kind: "client_render_error" });
  });
});
