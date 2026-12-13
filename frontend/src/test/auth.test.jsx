import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { mockApi, renderApp } from "./helpers.jsx";

test("S5-02 sends a logged-out visitor to the login page", async () => {
  const calls = mockApi({});

  renderApp("/bookings");

  expect(await screen.findByRole("heading", { name: "Log in" })).toBeTruthy();
  expect(calls).toHaveLength(0);
});
