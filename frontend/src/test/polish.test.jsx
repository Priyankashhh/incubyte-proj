import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { money } from "../lib/format.js";
import { aBooking, anEvent, mockApi, renderApp } from "./helpers.jsx";

const POLICY = "Free cancellation anytime before event start; seats are restored immediately and booked prices stay locked.";
const bar = () => within(screen.getByRole("navigation", { name: "Main" }));

test("S5-08 formats rupees with Indian grouping and drops empty paise", () => {
  expect(money("1499.00")).toBe("₹1,499");
  expect(money(150000)).toBe("₹1,50,000");
  expect(money("550.5")).toBe("₹550.50");
});

test("S5-01 shows and hides the password, and explains a forgotten one", async () => {
  mockApi({});
  const user = userEvent.setup();
  renderApp("/login");
  const password = screen.getByLabelText("Password");
  expect(screen.getByLabelText("Email").placeholder).toBe("alice@example.com");

  await user.click(screen.getByRole("button", { name: "Show password" }));
  expect(password.type).toBe("text");
  await user.click(screen.getByRole("button", { name: "Hide password" }));
  expect(password.type).toBe("password");
  await user.click(screen.getByRole("button", { name: "Forgot password?" }));
  expect(screen.getByText(/Password reset is not available yet/)).toBeTruthy();
});

test("S5-02 the profile menu shows who is signed in and closes on an outside click", async () => {
  mockApi({
    "POST /api/auth/login": { access_token: "abc", role: "admin" },
    "GET /api/events": [],
  });
  const user = userEvent.setup();
  renderApp("/login");
  await user.type(screen.getByLabelText("Email"), "ana@example.com");
  await user.type(screen.getByLabelText("Password"), "password123");
  await user.click(screen.getByRole("button", { name: "Let's Go" }));
  await screen.findByRole("region", { name: "Next up" });

  await user.click(bar().getByRole("button", { name: /Profile/ }));

  const menu = within(screen.getByRole("group", { name: "Account menu" }));
  expect(menu.getByText("ana@example.com")).toBeTruthy();
  expect(menu.getByText("Admin", { selector: "span" })).toBeTruthy();
  expect(menu.getByRole("link", { name: "My bookings" })).toBeTruthy();
  await user.click(document.body);
  expect(screen.queryByRole("group", { name: "Account menu" })).toBeNull();
});

test("S5-05 the city pill only shows where events are being browsed", async () => {
  mockApi({ "GET /api/bookings/me": [] });

  renderApp("/bookings", { role: "user" });

  expect(await screen.findByRole("heading", { name: "No passes in your wallet yet" })).toBeTruthy();
  expect(bar().queryByRole("button", { name: /^City:/ })).toBeNull();
  expect(screen.getByRole("link", { name: "Explore Events" }).getAttribute("href")).toBe("/");
});

test("S5-09 states the cancellation policy on My Bookings", async () => {
  mockApi({ "GET /api/bookings/me": [aBooking()] });

  renderApp("/bookings", { role: "user" });

  await screen.findByRole("region", { name: "Confirmed" });
  expect(screen.getByText(POLICY)).toBeTruthy();
});

test("S5-07 states the cancellation policy in the booking modal", async () => {
  mockApi({ "GET /api/events": [anEvent()] });
  const user = userEvent.setup();
  renderApp("/", { role: "user" });

  await user.click((await screen.findAllByRole("button", { name: "Book Event 1" }))[0]);

  expect(within(screen.getByRole("dialog")).getByText(POLICY)).toBeTruthy();
});

test("S5-07 labels a sold-out card's button Sold Out", async () => {
  mockApi({ "GET /api/events": [anEvent({ seats_available: 0 })] });

  renderApp("/", { role: "user" });

  const grid = within(await screen.findByRole("region", { name: "Upcoming events" }));
  const button = await grid.findByRole("button", { name: "Sold Out: Event 1" });
  expect(button.disabled).toBe(true);
  expect(button.textContent).toBe("Sold Out");
});

test("S5-05 counts the applied filters on the Filters button", async () => {
  mockApi({ "GET /api/events": [anEvent()], "GET /api/events/search": [] });
  const user = userEvent.setup();
  renderApp("/", { role: "user" });
  const dock = within(await screen.findByRole("region", { name: "Find events" }));

  await user.click(dock.getByRole("button", { name: "Filters" }));
  await user.type(dock.getByLabelText("Min Price"), "100");
  await user.type(dock.getByLabelText("Max Price"), "900");
  await user.click(dock.getByRole("button", { name: "Search" }));

  expect(dock.getByRole("button", { name: "Filters 2 active" })).toBeTruthy();
  await user.click(dock.getByRole("button", { name: "Clear filters" }));
  expect(dock.getByRole("button", { name: "Filters" })).toBeTruthy();
});

test("S5-06 answers the four common questions and ends with working footer links", async () => {
  mockApi({ "GET /api/events": [] });

  renderApp("/", { role: "user" });

  for (const question of [
    "How does booking work?",
    "Can I cancel my tickets?",
    "Will my ticket price ever change after booking?",
    "Where do I find my ticket pass / QR code?",
  ]) {
    expect(screen.getByText(question)).toBeTruthy();
  }
  const footer = within(screen.getByRole("navigation", { name: "Footer" }));
  expect(footer.getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual(["/", "/bookings"]);
});
