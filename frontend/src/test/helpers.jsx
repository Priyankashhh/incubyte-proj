import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";

import App from "../App.jsx";

export const API = "http://127.0.0.1:8000";

/** Fakes the backend. Keys are "METHOD /path"; values are a body, [status, body] or a function. */
export function mockApi(routes) {
  const calls = [];
  vi.stubGlobal("fetch", async (url, options = {}) => {
    const { pathname, search, searchParams } = new URL(url);
    const method = options.method ?? "GET";
    const call = {
      method,
      path: pathname,
      search,
      params: Object.fromEntries(searchParams),
      body: options.body ? JSON.parse(options.body) : undefined,
      headers: options.headers ?? {},
    };
    calls.push(call);
    let reply = routes[`${method} ${pathname}`] ?? [404, { detail: "Not Found" }];
    if (typeof reply === "function") reply = await reply(call);
    const [status, body] = Array.isArray(reply) && typeof reply[0] === "number" ? reply : [200, reply];
    return new Response(status === 204 ? null : JSON.stringify(body), { status });
  });
  return calls;
}

export function renderApp(path = "/", { role } = {}) {
  if (role) localStorage.setItem("session", JSON.stringify({ token: "test-token", role }));
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const inDays = (days) => new Date(Date.now() + days * 86_400_000).toISOString();

export function anEvent(overrides = {}) {
  const id = overrides.id ?? 1;
  return {
    id,
    code: `EV-${id}`,
    name: `Event ${id}`,
    venue: "Town Hall",
    category: "concert",
    starts_at: inDays(id),
    price: "499.00",
    seats_available: 10,
    city: "Pune",
    artist_name: null,
    artist_bio: null,
    ...overrides,
  };
}

export function aBooking(overrides = {}) {
  const { event, ...rest } = overrides;
  return {
    id: 7,
    tickets: 2,
    total_price: "998.00",
    status: "confirmed",
    booked_at: inDays(-1),
    cancelled_at: null,
    event: { id: 1, code: "EV-1", name: "Event 1", venue: "Town Hall", starts_at: inDays(3), ...event },
    ...rest,
  };
}
