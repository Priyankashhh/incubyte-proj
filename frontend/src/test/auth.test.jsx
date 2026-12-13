import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionGlobalConfig } from "framer-motion";
import { expect, test } from "vitest";

import { mockApi, renderApp } from "./helpers.jsx";

test("S5-02 sends a logged-out visitor to the login page", async () => {
  const calls = mockApi({});

  renderApp("/bookings");

  expect(await screen.findByRole("button", { name: "Let's Go" })).toBeTruthy();
  expect(calls).toHaveLength(0);
});

async function fillLogin(user, password) {
  await user.type(screen.getByLabelText("Email"), "ana@example.com");
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Let's Go" }));
}

test("S5-01 logs in and stores the session", async () => {
  const calls = mockApi({
    "POST /api/auth/login": { access_token: "abc", token_type: "bearer", role: "user" },
    "GET /api/events": [],
  });
  const user = userEvent.setup();
  renderApp("/login");

  await fillLogin(user, "password123");

  expect(await screen.findByRole("region", { name: "Next up" })).toBeTruthy();
  expect(JSON.parse(localStorage.getItem("session"))).toEqual({ token: "abc", role: "user", email: "ana@example.com" });
  expect(calls[0].body).toEqual({ email: "ana@example.com", password: "password123" });
});

test("S5-01 shows the server message for a wrong password", async () => {
  mockApi({ "POST /api/auth/login": [401, { detail: "Incorrect email or password" }] });
  const user = userEvent.setup();
  renderApp("/login");

  await fillLogin(user, "wrong-password");

  expect((await screen.findByRole("alert")).textContent).toBe("Incorrect email or password");
  expect(screen.getByRole("button", { name: "Let's Go" })).toBeTruthy();
});

test("S5-01 registers, logs in and opens the events page", async () => {
  const calls = mockApi({
    "POST /api/auth/register": [201, { id: 1, name: "Ana", email: "ana@example.com", role: "user" }],
    "POST /api/auth/login": { access_token: "abc", token_type: "bearer", role: "user" },
    "GET /api/events": [],
  });
  const user = userEvent.setup();
  renderApp("/register");

  await user.type(screen.getByLabelText("Name"), "Ana");
  await user.type(screen.getByLabelText("Email"), "ana@example.com");
  await user.type(screen.getByLabelText("Password"), "password123");
  await user.click(screen.getByRole("button", { name: "Create Pass" }));

  expect(await screen.findByRole("region", { name: "Next up" })).toBeTruthy();
  expect(calls[0].body).toEqual({ name: "Ana", email: "ana@example.com", password: "password123" });
  expect(calls[1].path).toBe("/api/auth/login");
});

test("S5-02 clears the session and returns to login when the API answers 401", async () => {
  mockApi({ "GET /api/events": [401, { detail: "Not authenticated" }] });

  renderApp("/", { role: "user" });

  expect(await screen.findByRole("button", { name: "Let's Go" })).toBeTruthy();
  expect(localStorage.getItem("session")).toBeNull();
});

test("S5-02 logs out from the masthead", async () => {
  mockApi({ "GET /api/events": [] });
  const user = userEvent.setup();
  renderApp("/", { role: "user" });

  await user.click(screen.getByRole("button", { name: /Profile/ }));
  await user.click(screen.getByRole("button", { name: "Log out" }));

  expect(screen.getByRole("button", { name: "Let's Go" })).toBeTruthy();
  expect(localStorage.getItem("session")).toBeNull();
});

const bar = () => within(screen.getByRole("navigation", { name: "Main" }));

test("S5-10 shows the Admin link to admins only", () => {
  mockApi({ "GET /api/events": [] });
  const { unmount } = renderApp("/", { role: "user" });
  expect(bar().getByRole("link", { name: "My bookings" })).toBeTruthy();
  expect(bar().queryByRole("link", { name: "Admin" })).toBeNull();
  unmount();

  renderApp("/", { role: "admin" });
  expect(bar().getByRole("link", { name: "Admin" })).toBeTruthy();
});

test("S5-01 switches between Log In and Sign Up with the segmented toggle", async () => {
  mockApi({});
  const user = userEvent.setup();
  renderApp("/login");
  expect(screen.getByRole("heading", { name: "Your night starts here" })).toBeTruthy();

  await user.click(screen.getByRole("link", { name: "Sign Up" }));

  expect(screen.getByRole("link", { name: "Sign Up" }).getAttribute("aria-current")).toBe("page");
  expect(screen.getByLabelText("Name")).toBeTruthy();
  await user.click(screen.getByRole("link", { name: "Log In" }));
  expect(screen.queryByLabelText("Name")).toBeNull();
});

test("S5-01 the Sign Up toggle is the only way to switch modes on the login card", () => {
  mockApi({});
  renderApp("/login");

  expect(screen.queryByRole("button", { name: "Register" })).toBeNull();
  expect(screen.getByRole("link", { name: "Sign Up" })).toBeTruthy();
});

async function adminLogin(role) {
  mockApi({
    "POST /api/auth/login": { access_token: "abc", token_type: "bearer", role },
    "GET /api/events": [],
  });
  const user = userEvent.setup();
  renderApp("/login");
  await user.click(screen.getByRole("button", { name: "Admin Login" }));
  expect(screen.getByRole("heading", { name: "Admin Box-Office Sign In" })).toBeTruthy();
  await fillLogin(user, "password123");
  return user;
}

test("S5-01 Admin Login takes an admin straight to the dashboard", async () => {
  await adminLogin("admin");

  expect(await screen.findByRole("heading", { name: "Manage events" })).toBeTruthy();
});

test("S5-01 Admin Login refuses a normal account and keeps no token", async () => {
  const user = await adminLogin("user");

  expect((await screen.findByRole("alert")).textContent).toBe("This account does not have admin access.");
  expect(localStorage.getItem("session")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Back to standard sign in" }));
  expect(screen.queryByRole("heading", { name: "Admin Box-Office Sign In" })).toBeNull();
  expect(screen.queryByRole("alert")).toBeNull();
});

test("S5-01 types the headline out one character at a time", async () => {
  MotionGlobalConfig.skipAnimations = false;
  mockApi({});
  renderApp("/login");
  const headline = screen.getByRole("heading", { name: "Your night starts here" });
  const typed = () => headline.querySelector("[data-typed]").textContent;

  expect(typed().length).toBeLessThan(5);
  await expect.poll(typed, { timeout: 4000 }).toBe("Your night starts here");
  MotionGlobalConfig.skipAnimations = true;
});
