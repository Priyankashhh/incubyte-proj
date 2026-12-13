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
  const near = within(await screen.findByRole("region", { name: "Near you" }));
  return { calls, user, near };
}

const locate = (user, near) => user.click(near.getByRole("button", { name: "Use my location" }));
const names = (near) => near.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent);
const picker = (near) => near.getByLabelText("Your city");

test("S5-04 matches the location to the nearest listed city without sending it anywhere", async () => {
  locationGives(12.93, 77.61); // in Bengaluru
  const { calls, user, near } = await openNearYou();

  await locate(user, near);

  expect(picker(near).value).toBe("Bengaluru");
  await expect.poll(() => names(near)).toEqual(["Event 2"]);
  expect(calls.every((call) => !`${call.path}${call.search}`.includes("12.9"))).toBe(true);
});

test("S5-04 falls back to the city picker when location is denied", async () => {
  locationGives(null);
  const { user, near } = await openNearYou();

  await locate(user, near);

  expect(near.getByRole("status").textContent).toContain("Pick your city");
  expect(document.activeElement).toBe(picker(near));
  await user.selectOptions(picker(near), "Pune");
  await expect.poll(() => names(near)).toEqual(["Event 1"]);
});

test("S5-04 falls back when location is unsupported or far from every listed city", async () => {
  const { user, near } = await openNearYou();
  await locate(user, near);
  expect(near.getByRole("status").textContent).toContain("Pick your city");

  locationGives(0, 0);
  await locate(user, near);
  expect(near.getByRole("status").textContent).toContain("no listed city within 100 km");

  await user.selectOptions(picker(near), "Tokyo");
  expect(near.getByText("No upcoming events in Tokyo yet.")).toBeTruthy();
});
