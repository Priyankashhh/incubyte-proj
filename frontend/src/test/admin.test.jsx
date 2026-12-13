import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { anEvent, mockApi, renderApp } from "./helpers.jsx";

const existing = anEvent({ id: 1, name: "Monsoon Jazz", artist_name: "Asha Rao" });

async function openAdmin(routes = {}) {
  const calls = mockApi({ "GET /api/events": [existing], ...routes });
  const user = userEvent.setup();
  renderApp("/admin", { role: "admin" });
  await screen.findByRole("button", { name: "Edit EV-1" });
  return { calls, user };
}

const click = (user, name) => user.click(screen.getByRole("button", { name }));
const field = (label) => screen.getByLabelText(label);
const sent = (calls, method) => calls.find((call) => call.method === method);

const modal = () => screen.queryByRole("dialog");

async function fillNewEvent(user) {
  await click(user, "Create Event");
  await user.type(field("Code"), "NEW-1");
  await user.type(field("Name"), "Night Market");
  await user.type(field("Venue"), "Dock 4");
  await user.selectOptions(field("Category"), "other");
  await user.type(field("Starts At"), "2027-03-05T19:30");
  await user.type(field("Price"), "120.50");
  await user.type(field("Initial Seats"), "80");
}

test("S5-10 keeps a normal user out of the admin page", async () => {
  mockApi({ "GET /api/events": [] });

  renderApp("/admin", { role: "user" });

  expect(await screen.findByRole("region", { name: "Next up" })).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Manage events" })).toBeNull();
});

test("S5-10 creates an event with a UTC start time and null for blank optional fields", async () => {
  const { calls, user } = await openAdmin({ "POST /api/events": [201, anEvent({ id: 2 })] });

  await fillNewEvent(user);
  await click(user, "Publish Event");

  expect((await screen.findByRole("status")).textContent).toBe("Night Market created.");
  expect(modal()).toBeNull();
  expect(sent(calls, "POST").body).toEqual({
    code: "NEW-1",
    name: "Night Market",
    venue: "Dock 4",
    category: "other",
    starts_at: new Date("2027-03-05T19:30").toISOString(),
    price: "120.50",
    seats_available: 80,
    city: null,
    artist_name: null,
    artist_bio: null,
  });
});

test("S5-10 edits an event without ever sending seats_available", async () => {
  const { calls, user } = await openAdmin({ "PUT /api/events/1": existing });

  await click(user, "Edit EV-1");
  expect(field("Name").value).toBe("Monsoon Jazz");
  expect(screen.queryByLabelText("Initial Seats")).toBeNull();
  await user.clear(field("Artist Name"));
  await click(user, "Save changes");

  await screen.findByRole("status");
  const { body } = sent(calls, "PUT");
  expect(body).not.toHaveProperty("seats_available");
  expect(body.artist_name).toBeNull();
  expect(Math.abs(new Date(body.starts_at) - new Date(existing.starts_at))).toBeLessThan(60_000);
});

test("S5-10 adds seats through add-seats", async () => {
  const { calls, user } = await openAdmin({ "POST /api/events/1/add-seats": existing });

  await click(user, "Add seats to EV-1");
  await user.type(field("Seats to add to EV-1"), "25");
  await click(user, "Add");

  await screen.findByRole("status");
  expect(sent(calls, "POST").path).toBe("/api/events/1/add-seats");
  expect(sent(calls, "POST").body).toEqual({ seats: 25 });
});

test("S5-10 deletes an event only after inline confirmation", async () => {
  const { calls, user } = await openAdmin({ "DELETE /api/events/1": [204] });

  await click(user, "Delete EV-1");
  await click(user, "Keep EV-1");
  expect(sent(calls, "DELETE")).toBeUndefined();
  await click(user, "Delete EV-1");
  await click(user, "Confirm delete EV-1");

  expect((await screen.findByRole("status")).textContent).toBe("Monsoon Jazz deleted.");
});

test("S5-10 summarises upcoming events, seats available and sold-out shows", async () => {
  await openAdmin({
    "GET /api/events": [existing, anEvent({ id: 2, seats_available: 0 }), anEvent({ id: 3, seats_available: 5 })],
  });

  const value = (label) => screen.getByText(label, { selector: "dt" }).nextSibling.textContent;

  expect(value("Upcoming events")).toBe("3");
  expect(value("Seats available")).toBe("15");
  expect(value("Sold-out events")).toBe("1");
});

test("S5-10 opens the create modal when arriving from Create first event", async () => {
  mockApi({ "GET /api/events": [] });
  const user = userEvent.setup();
  renderApp("/", { role: "admin" });

  await user.click(await screen.findByRole("link", { name: "Create first event" }));

  expect(within(screen.getByRole("dialog")).getByRole("heading", { name: "Create event" })).toBeTruthy();
});

test("S5-11 shows the server message for a duplicate event code and keeps the form", async () => {
  const { user } = await openAdmin({ "POST /api/events": [409, { detail: "Event code is already in use" }] });

  await fillNewEvent(user);
  await click(user, "Publish Event");

  expect((await within(modal()).findByRole("alert")).textContent).toBe("Event code is already in use");
  expect(field("Name").value).toBe("Night Market");
});

test("S5-11 shows why an event with bookings cannot be deleted, as plain text", async () => {
  const detail = "Event has bookings and cannot be deleted <img src=x>";
  const { user } = await openAdmin({ "DELETE /api/events/1": [409, { detail }] });

  await click(user, "Delete EV-1");
  await click(user, "Confirm delete EV-1");

  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toBe(detail);
  expect(within(alert).queryByRole("img")).toBeNull();
});
