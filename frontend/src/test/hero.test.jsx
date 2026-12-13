import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";

import { anEvent, mockApi, renderApp } from "./helpers.jsx";

async function heroCards(events) {
  mockApi({ "GET /api/events": events });
  renderApp("/", { role: "user" });
  const hero = await screen.findByRole("region", { name: "Next up" });
  await within(hero).findAllByRole("article");
  return within(hero).getAllByRole("article");
}

test("S5-03 shows ticket cards for the next four upcoming events", async () => {
  const events = [1, 2, 3, 4, 5].map((id) => anEvent({ id }));
  events[0] = anEvent({ id: 1, name: "Monsoon Jazz", venue: "Blue Frog", price: "750" });

  const cards = await heroCards(events);

  expect(cards).toHaveLength(4);
  const first = within(cards[0]);
  expect(first.getByRole("heading", { name: "Monsoon Jazz" })).toBeTruthy();
  for (const text of ["EV-1", "Blue Frog, Pune", "₹750.00", "10 seats left"]) {
    expect(first.getByText(text)).toBeTruthy();
  }
  expect(first.getByRole("button", { name: "Book Monsoon Jazz" }).disabled).toBe(false);
  expect(first.getByRole("button", { name: "See more about Monsoon Jazz" })).toBeTruthy();
});

test("S5-03 shows only the events that exist", async () => {
  expect(await heroCards([anEvent()])).toHaveLength(1);
});

test("S5-03 stamps sold-out and started events and disables Book", async () => {
  const started = new Date(Date.now() - 1000).toISOString();

  const [soldOut, gone] = await heroCards([
    anEvent({ id: 1, seats_available: 0 }),
    anEvent({ id: 2, starts_at: started }),
  ]);

  expect(within(soldOut).getByText("Sold out")).toBeTruthy();
  expect(within(soldOut).getByRole("button", { name: "Book Event 1" }).disabled).toBe(true);
  expect(within(gone).getByText("Started")).toBeTruthy();
  expect(within(gone).getByRole("button", { name: "Book Event 2" }).disabled).toBe(true);
});

test("S5-03 says 1 seat, not 1 seats, for the last one", async () => {
  const [card] = await heroCards([anEvent({ seats_available: 1 })]);

  expect(within(card).getByText("1 seat left")).toBeTruthy();
});
