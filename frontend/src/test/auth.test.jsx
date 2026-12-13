import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { mockApi, renderApp } from "./helpers.jsx";

test("S5-02 sends a logged-out visitor to the login page", async () => {
  const calls = mockApi({});

  renderApp("/bookings");

  expect(await screen.findByRole("heading", { name: "Log in" })).toBeTruthy();
  expect(calls).toHaveLength(0);
});

async function fillLogin(user, password) {
  await user.type(screen.getByLabelText("Email"), "ana@example.com");
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Log in" }));
}

test("S5-01 logs in and stores the session", async () => {
  const calls = mockApi({
    "POST /api/auth/login": { access_token: "abc", token_type: "bearer", role: "user" },
    "GET /api/events": [],
  });
  const user = userEvent.setup();
  renderApp("/login");

  await fillLogin(user, "password123");

  expect(await screen.findByRole("heading", { name: "You are invited" })).toBeTruthy();
  expect(JSON.parse(localStorage.getItem("session"))).toEqual({ token: "abc", role: "user" });
  expect(calls[0].body).toEqual({ email: "ana@example.com", password: "password123" });
});

test("S5-01 shows the server message for a wrong password", async () => {
  mockApi({ "POST /api/auth/login": [401, { detail: "Incorrect email or password" }] });
  const user = userEvent.setup();
  renderApp("/login");

  await fillLogin(user, "wrong-password");

  expect((await screen.findByRole("alert")).textContent).toBe("Incorrect email or password");
  expect(screen.getByRole("heading", { name: "Log in" })).toBeTruthy();
});
