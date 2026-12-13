import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";

import { anEvent, mockApi, renderApp } from "./helpers.jsx";

test("S5-06 spotlights each artist once with their bio", async () => {
  const artist = { artist_name: "Asha Rao", artist_bio: "Sings in the rain." };
  mockApi({ "GET /api/events": [anEvent({ id: 1, ...artist }), anEvent({ id: 2, ...artist }), anEvent({ id: 3 })] });

  renderApp("/", { role: "user" });

  const spotlight = within(await screen.findByRole("region", { name: "Artist spotlight" }));
  expect(spotlight.getAllByRole("article")).toHaveLength(1);
  expect(spotlight.getByRole("heading", { name: "Asha Rao" })).toBeTruthy();
  expect(spotlight.getByText("Sings in the rain.")).toBeTruthy();
});

test("S5-06 hides the spotlight when no event has artist information", async () => {
  mockApi({ "GET /api/events": [anEvent()] });

  renderApp("/", { role: "user" });

  await screen.findAllByRole("article");
  expect(screen.queryByRole("region", { name: "Artist spotlight" })).toBeNull();
});
