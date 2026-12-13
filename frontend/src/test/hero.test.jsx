import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { anEvent, mockApi, renderApp } from "./helpers.jsx";

async function openWall(events, role = "user") {
  mockApi({ "GET /api/events": events });
  const user = userEvent.setup();
  renderApp("/", { role });
  const wall = within(await screen.findByRole("region", { name: "Next up" }));
  if (events.length) await wall.findByRole("article");
  return { user, wall };
}

const flanks = (wall) => wall.queryAllByRole("button", { name: /on the main screen$/ });
const onScreen = (wall) => within(wall.getByRole("article"));

test("S5-03 puts the next event on the main TV and up to three beside it", async () => {
  const events = [1, 2, 3, 4, 5].map((id) => anEvent({ id }));
  events[0] = anEvent({ id: 1, name: "Monsoon Jazz", venue: "Blue Frog", price: "750" });

  const { wall } = await openWall(events);

  const main = onScreen(wall);
  expect(main.getByRole("heading", { name: "Monsoon Jazz" })).toBeTruthy();
  for (const text of ["Live on air", "Blue Frog, Pune", "₹750.00", "10 seats left"]) {
    expect(main.getByText(text)).toBeTruthy();
  }
  expect(main.getByRole("button", { name: "Book Now: Monsoon Jazz" }).disabled).toBe(false);
  expect(main.getByRole("button", { name: "See more about Monsoon Jazz" })).toBeTruthy();
  expect(flanks(wall)).toHaveLength(3);
});

test("S5-03 shows only the TVs it has events for", async () => {
  const { wall } = await openWall([anEvent()]);

  expect(flanks(wall)).toHaveLength(0);
});

test("S5-03 swaps a side TV onto the main screen", async () => {
  const { user, wall } = await openWall([anEvent({ id: 1 }), anEvent({ id: 2 })]);

  await user.click(wall.getByRole("button", { name: "Put Event 2 on the main screen" }));

  expect(onScreen(wall).getByRole("heading", { name: "Event 2" })).toBeTruthy();
  expect(wall.getByRole("button", { name: "Put Event 1 on the main screen" })).toBeTruthy();
});

test("S5-03 stamps sold-out and started events and disables Book Now", async () => {
  const started = new Date(Date.now() - 1000).toISOString();
  const { user, wall } = await openWall([
    anEvent({ id: 1, seats_available: 0 }),
    anEvent({ id: 2, starts_at: started }),
  ]);
  const book = (name) => onScreen(wall).getByRole("button", { name: `Book Now: ${name}` });

  expect(onScreen(wall).getByText("Sold out")).toBeTruthy();
  expect(book("Event 1").disabled).toBe(true);
  await user.click(wall.getByRole("button", { name: "Put Event 2 on the main screen" }));
  expect(onScreen(wall).getByText("Started")).toBeTruthy();
  expect(book("Event 2").disabled).toBe(true);
});

test("S5-03 says 1 seat, not 1 seats, for the last one", async () => {
  const { wall } = await openWall([anEvent({ seats_available: 1 })]);

  expect(onScreen(wall).getByText("1 seat left")).toBeTruthy();
});

test("S5-03 shows a standby screen and a single empty state when there are no events", async () => {
  const { wall } = await openWall([]);

  expect(await wall.findByText("No upcoming events yet. New shows are announced here first.")).toBeTruthy();
  expect(screen.getAllByText(/No upcoming events/)).toHaveLength(1);
  expect(wall.queryByRole("link", { name: "Open Admin Dashboard" })).toBeNull();
});

test("S5-03 offers an admin the dashboard from the standby screen", async () => {
  const { wall } = await openWall([], "admin");

  expect((await wall.findByRole("link", { name: "Open Admin Dashboard" })).getAttribute("href")).toBe("/admin");
});
