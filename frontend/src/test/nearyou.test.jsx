import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";

import { anEvent, mockApi, renderApp } from "./helpers.jsx";

const events = [
  anEvent({ id: 1, city: "Pune" }),
  anEvent({ id: 2, city: "Bangalore" }),
  anEvent({ id: 3, city: null }),
];

afterEach(() => delete navigator.geolocation);

function locationGives(latitude, longitude) {
  const reply = (found, failed) =>
    latitude === null ? failed({ code: 1 }) : found({ coords: { latitude, longitude } });
  Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition: reply } });
}

async function openNearYou() {
  const calls = mockApi({ "GET /api/events": events });
  const user = userEvent.setup();
  renderApp("/", { role: "user" });
  await screen.findByRole("region", { name: "Upcoming events" });
  const near = within(screen.getByRole("region", { name: "Find events" }));
  const grid = within(screen.getByRole("region", { name: "Upcoming events" }));
  return { calls, user, near, grid };
}

const locate = (user, near) => user.click(near.getByRole("button", { name: "Use My Location" }));
const names = (grid) => grid.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent);
const pill = (near, name) => near.getByRole("button", { name, pressed: true });
const choose = (user, near, name) => user.click(near.getByRole("button", { name }));

test("S5-04 matches the location to the nearest listed city without sending it anywhere", async () => {
  locationGives(12.93, 77.61); // in Bengaluru
  const { calls, user, near, grid } = await openNearYou();

  await locate(user, near);

  expect(pill(near, "Bengaluru")).toBeTruthy();
  await expect.poll(() => names(grid)).toEqual(["Event 2"]);
  expect(calls.every((call) => !`${call.path}${call.search}`.includes("12.9"))).toBe(true);
});

test("S5-04 falls back to the city picker when location is denied", async () => {
  locationGives(null);
  const { user, near, grid } = await openNearYou();

  await locate(user, near);

  expect(near.getByRole("status").textContent).toContain("Pick your city");
  expect(document.activeElement).toBe(near.getByRole("button", { name: "All cities" }));
  await choose(user, near, "Pune");
  await expect.poll(() => names(grid)).toEqual(["Event 1"]);
});

test("S5-04 falls back when location is unsupported or far from every listed city", async () => {
  const { user, near, grid } = await openNearYou();
  await locate(user, near);
  expect(near.getByRole("status").textContent).toContain("Pick your city");

  locationGives(0, 0);
  await locate(user, near);
  expect(near.getByRole("status").textContent).toContain("no listed city within 100 km");

  locationGives(35.68, 139.69); // Tokyo, which has no events
  await locate(user, near);
  expect(grid.getByText("No upcoming events in Tokyo yet.")).toBeTruthy();
});

test("S5-04 the nav city pill and the dock pills stay in step", async () => {
  const { user, near, grid } = await openNearYou();
  expect(pill(near, "All cities")).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "City: All cities" }));
  expect(document.activeElement).toBe(pill(near, "All cities"));
  await choose(user, near, "Pune");
  expect(screen.getByRole("button", { name: "City: Pune" })).toBeTruthy();
  await choose(user, near, "All cities");

  expect(screen.getByRole("button", { name: "City: All cities" })).toBeTruthy();
  expect(names(grid)).toHaveLength(3);
});
