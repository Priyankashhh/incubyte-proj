import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { anEvent, mockApi, renderApp } from "./helpers.jsx";

const all = [anEvent({ id: 1, city: "Pune" }), anEvent({ id: 2, city: "Delhi" })];

async function openList(routes) {
  const calls = mockApi({ "GET /api/events": all, ...routes });
  const user = userEvent.setup();
  renderApp("/", { role: "user" });
  const list = within(await screen.findByRole("region", { name: "Upcoming events" }));
  return { calls, user, list };
}

const names = (list) => list.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent);
const searches = (calls) => calls.filter((call) => call.path === "/api/events/search");

test("S5-05 lists every upcoming event before any filter", async () => {
  const { list } = await openList();

  expect(await list.findAllByRole("article")).toHaveLength(2);
});

test("S5-05 sends only the filled filters to the search endpoint", async () => {
  const { calls, user, list } = await openList({ "GET /api/events/search": [all[1]] });
  await list.findAllByRole("article");

  await user.type(list.getByLabelText("Event name"), "Event");
  await user.type(list.getByLabelText("Venue"), "Hall");
  await user.selectOptions(list.getByLabelText("City"), "Delhi");
  await user.selectOptions(list.getByLabelText("Category"), "theatre");
  await user.type(list.getByLabelText("From date"), "2027-01-02");
  await user.type(list.getByLabelText("Max price"), "900");
  await user.click(list.getByRole("button", { name: "Search" }));

  await expect.poll(() => names(list)).toEqual(["Event 2"]);
  expect(searches(calls)[0].params).toEqual({
    name: "Event",
    venue: "Hall",
    city: "Delhi",
    category: "theatre",
    date_from: "2027-01-02",
    max_price: "900",
  });
});

test("S5-05 shows an empty state, and clearing the filters brings events back", async () => {
  const { user, list } = await openList({ "GET /api/events/search": [] });
  await list.findAllByRole("article");

  await user.type(list.getByLabelText("Event name"), "nothing");
  await user.click(list.getByRole("button", { name: "Search" }));
  expect(await list.findByText("No events match those filters.")).toBeTruthy();

  await user.click(list.getByRole("button", { name: "Clear filters" }));
  expect(await list.findAllByRole("article")).toHaveLength(2);
  expect(list.getByLabelText("Event name").value).toBe("");
});
