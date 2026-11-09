/** @vitest-environment jsdom */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const refreshMutateAsync = vi.hoisted(() => vi.fn());
const setStatusData = vi.hoisted(() => vi.fn());
const statusData = vi.hoisted(() => ({
  checkedAt: "2026-11-09T12:00:00.000Z",
  components: [{ id: "application", name: "Aplicación web", status: "operational", detail: "La solicitud de estado llegó al servidor." }],
  incidents: [],
  totalVisits: 10,
}));

vi.mock("@/components/SiteFooter", () => ({ default: () => <footer /> }));
vi.mock("@/components/BrandMark", () => ({ default: () => <span>RZ</span> }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ site: { status: { setData: setStatusData } } }),
    site: {
      status: { useQuery: () => ({ data: statusData, isLoading: false, isError: false }) },
      refreshStatus: { useMutation: () => ({ mutateAsync: refreshMutateAsync }) },
    },
    auth: { me: { useQuery: () => ({ data: null }) } },
  },
}));

import Status, { getManualRefreshMessage } from "./Status";

describe("actualización manual de Estado", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html></html>", { status: 200 })));
  });
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it("describe cada estado con lenguaje claro", () => {
    expect(getManualRefreshMessage("idle")).toBe("");
    expect(getManualRefreshMessage("refreshing")).toBe("Comprobando todos los servicios…");
    expect(getManualRefreshMessage("done")).toBe("Información actualizada.");
    expect(getManualRefreshMessage("error")).toContain("No se pudo actualizar");
  });

  it("muestra el botón, bloquea pulsaciones repetidas y actualiza los datos", async () => {
    let resolveRefresh: (value: typeof statusData) => void = () => undefined;
    refreshMutateAsync.mockImplementation(() => new Promise(resolve => { resolveRefresh = resolve; }));
    render(<Status />);

    const button = screen.getByRole("button", { name: /Actualizar ahora/ });
    const fetchMock = vi.mocked(fetch);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const fetchCallsBeforeClick = fetchMock.mock.calls.length;

    fireEvent.click(button);
    const busyButton = await screen.findByRole("button", { name: /Actualizando/ });
    expect(busyButton).toHaveProperty("disabled", true);
    expect(busyButton.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("status").textContent).toBe("Comprobando todos los servicios…");

    fireEvent.click(busyButton);
    expect(refreshMutateAsync).toHaveBeenCalledTimes(1);
    // También se vuelven a comprobar las rutas del mapa del sitio.
    expect(fetchMock.mock.calls.length).toBeGreaterThan(fetchCallsBeforeClick);

    const fresh = { ...statusData, checkedAt: "2026-11-09T12:05:00.000Z" };
    await act(async () => { resolveRefresh(fresh); });

    await waitFor(() => expect(setStatusData).toHaveBeenCalledWith(undefined, fresh));
    expect(screen.getByRole("status").textContent).toBe("Información actualizada.");
    expect(screen.getByRole("button", { name: /Actualizar ahora/ })).toHaveProperty("disabled", false);
  });

  it("informa del fallo sin romper la página", async () => {
    refreshMutateAsync.mockRejectedValue(new Error("network"));
    render(<Status />);

    fireEvent.click(screen.getByRole("button", { name: /Actualizar ahora/ }));

    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("No se pudo actualizar"));
    expect(setStatusData).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Actualizar ahora/ })).toHaveProperty("disabled", false);
    expect(screen.getByRole("heading", { name: "Disponibilidad" })).toBeTruthy();
  });
});
