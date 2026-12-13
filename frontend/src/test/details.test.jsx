import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { anEvent, mockApi, renderApp } from "./helpers.jsx";

async function openDetails(trigger = "See more about Event 1") {
  const user = userEvent.setup();
  renderApp("/", { role: "user" });
  const hero = await screen.findByRole("region", { name: "Next up" });
  await user.click(await within(hero).findByRole("button", { name: trigger }));
  return { user, hero, dialog: within(screen.getByRole("dialog")) };
}

test("S5-06 See more opens the event details under labelled facts", async () => {
  mockApi({ "GET /api/events": [anEvent({ price: "250", artist_name: "Asha Rao", artist_bio: "Sings in the rain." })] });

  const { user, dialog } = await openDetails();

  expect(dialog.getByRole("heading", { name: "Event 1" })).toBeTruthy();
  for (const label of ["Date", "Venue", "City", "Category", "Code", "Price", "Seats left"]) {
    expect(dialog.getByText(label, { selector: "dt" })).toBeTruthy();
  }
  for (const value of ["Town Hall", "Pune", "Concert", "₹250.00", "EV-1"]) {
    expect(dialog.getByText(value, { selector: "dd" })).toBeTruthy();
  }

  expect(dialog.getByText("Sings in the rain.")).toBeTruthy();

  await user.click(dialog.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("S5-06 closing the details returns focus to the button that opened them", async () => {
  mockApi({ "GET /api/events": [anEvent()] });
  const { user, hero, dialog } = await openDetails();

  await user.click(dialog.getByRole("button", { name: "Close" }));

  expect(document.activeElement).toBe(within(hero).getByRole("button", { name: "See more about Event 1" }));
});

test("S5-06 clicking the card itself opens the details", async () => {
  mockApi({ "GET /api/events": [anEvent()] });
  const user = userEvent.setup();
  renderApp("/", { role: "user" });
  const hero = await screen.findByRole("region", { name: "Next up" });

  await user.click(await within(hero).findByRole("heading", { name: "Event 1" }));

  expect(screen.getByRole("dialog")).toBeTruthy();
});

const booked = (tickets) => [201, { id: 42, tickets, total_price: "1497.00", status: "confirmed" }];
const count = () => screen.getByRole("spinbutton", { name: "Tickets" });
const confirm = () => screen.getByRole("button", { name: /confirm booking|booking/i });

async function type(user, value) {
  await user.clear(count());
  await user.type(count(), value);
}

test("S5-07 previews the total and books the chosen number of tickets", async () => {
  const calls = mockApi({
    "GET /api/events": [anEvent({ price: "499.00" })],
    "POST /api/events/1/book": booked(3),
  });
  const { user, dialog } = await openDetails("Book Now: Event 1");
  expect(document.activeElement).toBe(count());

  await type(user, "3");
  expect(dialog.getByText("Total ₹1497.00")).toBeTruthy();
  await user.click(confirm());

  expect((await dialog.findByRole("status")).textContent).toContain("TKT-EV-1-000042");
  const post = calls.find((call) => call.method === "POST");
  expect(post.body).toEqual({ tickets: 3 });
});

test("S5-07 refuses a ticket count outside 1 to the seats available", async () => {
  const calls = mockApi({ "GET /api/events": [anEvent({ seats_available: 4 })] });
  const { user, dialog } = await openDetails();

  for (const value of ["0", "5", "2.5"]) {
    await type(user, value);
    await user.click(confirm());
    expect(dialog.getByRole("alert").textContent).toBe("Choose a whole number from 1 to 4.");
  }
  expect(calls.every((call) => call.method === "GET")).toBe(true);
});

test("S5-07 disables the button while the booking is being made", async () => {
  let finish;
  const calls = mockApi({
    "GET /api/events": [anEvent()],
    "POST /api/events/1/book": () => new Promise((resolve) => (finish = resolve)),
  });
  const { user, dialog } = await openDetails();

  await user.click(confirm());
  await user.click(confirm());

  expect(confirm().disabled).toBe(true);
  expect(calls.filter((call) => call.method === "POST")).toHaveLength(1);
  finish(booked(1));
  await dialog.findByRole("status");
});

test("S5-07 shows the server's 400 and refreshes the seats", async () => {
  let seats = 5;
  mockApi({
    "GET /api/events": () => [anEvent({ seats_available: seats })],
    "POST /api/events/1/book": () => {
      seats = 1;
      return [400, { detail: "Not enough seats available" }];
    },
  });
  const { user, dialog } = await openDetails();

  await type(user, "3");
  await user.click(confirm());

  expect((await dialog.findByRole("alert")).textContent).toBe("Not enough seats available");
  expect(await dialog.findByText("1", { selector: "dd" })).toBeTruthy();
});

test("S5-07 disables Confirm Booking for a sold-out event", async () => {
  mockApi({ "GET /api/events": [anEvent({ seats_available: 0 })] });

  const { dialog } = await openDetails();

  expect(dialog.getByText("Sold out")).toBeTruthy();
  expect(confirm().disabled).toBe(true);
});

test("S5-07 disables Confirm Booking once the event has started", async () => {
  mockApi({ "GET /api/events": [anEvent({ starts_at: new Date(Date.now() - 1000).toISOString() })] });

  const { dialog } = await openDetails();

  expect(dialog.getByText("Started")).toBeTruthy();
  expect(confirm().disabled).toBe(true);
});

test("S5-07 steps the ticket count without leaving 1 to the seats available", async () => {
  mockApi({ "GET /api/events": [anEvent({ seats_available: 2 })] });
  const { user, dialog } = await openDetails();
  const less = dialog.getByRole("button", { name: "Remove one ticket" });
  const more = dialog.getByRole("button", { name: "Add one ticket" });
  expect(less.disabled).toBe(true);

  await user.click(more);
  expect(count().value).toBe("2");
  expect(more.disabled).toBe(true);
  await user.click(less);
  expect(count().value).toBe("1");
});

test("S5-07 links a finished booking to the ticket stub", async () => {
  mockApi({ "GET /api/events": [anEvent()], "POST /api/events/1/book": booked(1) });
  const { user, dialog } = await openDetails();

  await user.click(confirm());

  const link = await dialog.findByRole("link", { name: "View My Ticket Stub" });
  expect(link.getAttribute("href")).toBe("/bookings");
});
