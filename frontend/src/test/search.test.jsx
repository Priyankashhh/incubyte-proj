import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { anEvent, mockApi, renderApp } from "./helpers.jsx";

const all = [anEvent({ id: 1, city: "Pune" }), anEvent({ id: 2, city: "Delhi" }), anEvent({ id: 3, city: "Delhi" })];
const region = (name) => within(screen.getByRole("region", { name }));

async function openPage(routes, role = "user") {
  const calls = mockApi({ "GET /api/events": all, ...routes });
  const user = userEvent.setup();
  renderApp("/", { role });
  await screen.findByRole("region", { name: "Upcoming events" });
  return { calls, user, dock: region("Find events"), grid: region("Upcoming events") };
}

const names = (grid) => grid.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent);
const searches = (calls) => calls.filter((call) => call.path === "/api/events/search").map((call) => call.params);
const search = (user, dock) => user.click(dock.getByRole("button", { name: "Search" }));

test("S5-05 lists every upcoming event before any filter", async () => {
  const { grid } = await openPage();

  expect(await grid.findAllByRole("article")).toHaveLength(3);
});

test("S5-05 one search box matches event names or venues", async () => {
  const { calls, user, dock, grid } = await openPage({
    "GET /api/events/search": (call) => (call.params.name ? [all[2]] : [all[0], all[2]]),
  });

  await user.type(dock.getByLabelText("Search events"), "hall");
  await search(user, dock);

  await expect.poll(() => names(grid)).toEqual(["Event 1", "Event 3"]);
  expect(searches(calls)).toEqual([{ name: "hall" }, { venue: "hall" }]);
});

test("S5-05 filters by category from the icon strip and All resets it", async () => {
  const { calls, user, grid } = await openPage({ "GET /api/events/search": [all[1]] });
  const strip = region("Explore by category");

  await user.click(strip.getByRole("button", { name: "Theatre" }));

  await expect.poll(() => names(grid)).toEqual(["Event 2"]);
  expect(searches(calls)).toEqual([{ category: "theatre" }]);
  expect(strip.getByRole("button", { name: "Theatre" }).getAttribute("aria-pressed")).toBe("true");
  await user.click(strip.getByRole("button", { name: "All" }));
  await expect.poll(() => names(grid)).toHaveLength(3);
});

test("S5-05 sends date and price filters as the API expects them", async () => {
  const { calls, user, dock } = await openPage({ "GET /api/events/search": [] });

  await user.click(dock.getByRole("button", { name: "Filters" }));
  await user.type(dock.getByLabelText("Date From"), "2027-01-02");
  await user.type(dock.getByLabelText("Date To"), "2027-02-03");
  await user.type(dock.getByLabelText("Min Price"), "100");
  await user.type(dock.getByLabelText("Max Price"), "900");
  await search(user, dock);

  await expect.poll(() => searches(calls)).toEqual([
    { date_from: "2027-01-02", date_to: "2027-02-03", min_price: "100", max_price: "900" },
  ]);
});

test("S5-05 narrows the grid to a city picked from the chips", async () => {
  const { user, dock, grid } = await openPage();
  await grid.findAllByRole("article");

  await user.click(dock.getByRole("button", { name: "Delhi" }));

  expect(names(grid)).toEqual(["Event 2", "Event 3"]);
});

test("S5-05 offers to clear the filters when nothing matches", async () => {
  const { user, dock, grid } = await openPage({ "GET /api/events/search": [] });
  await grid.findAllByRole("article");

  await user.type(dock.getByLabelText("Search events"), "nothing");
  await search(user, dock);
  expect(await grid.findByText("No events match those filters.")).toBeTruthy();

  await user.click(grid.getByRole("button", { name: "Clear filters" }));
  expect(await grid.findAllByRole("article")).toHaveLength(3);
  expect(dock.getByLabelText("Search events").value).toBe("");
});

test("S5-05 invites an admin to create the first event when there are none", async () => {
  const { grid } = await openPage({ "GET /api/events": [] }, "admin");

  expect((await grid.findByRole("link", { name: "Create first event" })).getAttribute("href")).toBe("/admin");
});
