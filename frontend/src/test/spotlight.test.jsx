import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { anEvent, mockApi, renderApp } from "./helpers.jsx";

const NAME = "Artists in your district";
const artist = { artist_name: "Asha Rao", artist_bio: "Sings in the rain." };

test("S5-06 spotlights each artist once with their bio and next show", async () => {
  mockApi({ "GET /api/events": [anEvent({ id: 1, ...artist }), anEvent({ id: 2, ...artist }), anEvent({ id: 3 })] });

  renderApp("/", { role: "user" });

  const spotlight = within(await screen.findByRole("region", { name: NAME }));
  expect(spotlight.getAllByRole("article")).toHaveLength(1);
  expect(spotlight.getByRole("heading", { name: "Asha Rao" })).toBeTruthy();
  expect(spotlight.getByText("Sings in the rain.")).toBeTruthy();
  expect(spotlight.getByText("Event 1")).toBeTruthy();
});

test("S5-06 books the artist's show from the spotlight", async () => {
  mockApi({ "GET /api/events": [anEvent(artist)] });
  const user = userEvent.setup();
  renderApp("/", { role: "user" });
  const spotlight = within(await screen.findByRole("region", { name: NAME }));

  await user.click(spotlight.getByRole("button", { name: "Get Tickets: Asha Rao" }));

  expect(within(screen.getByRole("dialog")).getByRole("heading", { name: "Event 1" })).toBeTruthy();
});

test("S5-06 hides the spotlight when no event names an artist", async () => {
  mockApi({ "GET /api/events": [anEvent({ artist_bio: "A bio without a name." })] });

  renderApp("/", { role: "user" });

  await screen.findAllByRole("article");
  expect(screen.queryByRole("region", { name: NAME })).toBeNull();
});
