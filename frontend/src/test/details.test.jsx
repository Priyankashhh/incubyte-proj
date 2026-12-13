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
  mockApi({ "GET /api/events": [anEvent({ price: "250" })] });

  const { user, dialog } = await openDetails();

  expect(dialog.getByRole("heading", { name: "Event 1" })).toBeTruthy();
  for (const label of ["Date", "Venue", "City", "Category", "Price", "Seats"]) {
    expect(dialog.getByText(label, { selector: "dt" })).toBeTruthy();
  }
  for (const value of ["Town Hall", "Pune", "concert", "250.00"]) {
    expect(dialog.getByText(value, { selector: "dd" })).toBeTruthy();
  }

  await user.click(dialog.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("S5-06 clicking the card itself opens the details", async () => {
  mockApi({ "GET /api/events": [anEvent()] });
  const user = userEvent.setup();
  renderApp("/", { role: "user" });
  const hero = await screen.findByRole("region", { name: "Next up" });

  await user.click(await within(hero).findByRole("heading", { name: "Event 1" }));

  expect(screen.getByRole("dialog")).toBeTruthy();
});
