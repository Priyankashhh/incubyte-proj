import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { anEvent, mockApi, renderApp } from "./helpers.jsx";

const WAKING = "Waking up the box office server...";
const never = () => new Promise(() => {});
const banner = () => screen.queryByText(WAKING);
const slowly = { timeout: 3000 };

test("S5-12 says the server is waking only after 1.5 seconds", async () => {
  mockApi({ "GET /api/events": never });
  const started = Date.now();

  renderApp("/", { role: "user" });
  expect(banner()).toBeNull();

  expect(await screen.findByText(WAKING, {}, slowly)).toBeTruthy();
  expect(Date.now() - started).toBeGreaterThanOrEqual(1400);
});

test("S5-12 covers a slow log-in, the first request a visitor makes", async () => {
  mockApi({ "POST /api/auth/login": never });
  const user = userEvent.setup();
  renderApp("/login");

  await user.type(screen.getByLabelText("Email"), "ana@example.com");
  await user.type(screen.getByLabelText("Password"), "password123");
  await user.click(screen.getByRole("button", { name: "Let's Go" }));

  expect(await screen.findByText(WAKING, {}, slowly)).toBeTruthy();
});

test("S5-12 offers a retry when the server cannot be reached", async () => {
  let online = false;
  mockApi({
    "GET /api/events": () => {
      if (!online) throw new TypeError("Failed to fetch");
      return [anEvent()];
    },
  });
  const user = userEvent.setup();
  renderApp("/", { role: "user" });

  expect((await screen.findByRole("alert")).textContent).toContain("Could not reach the box office");
  online = true;
  await user.click(screen.getByRole("button", { name: "Try again" }));

  expect((await screen.findAllByRole("article")).length).toBeGreaterThan(0);
  expect(screen.queryByRole("alert")).toBeNull();
});
