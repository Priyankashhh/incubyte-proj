import { expect, test } from "vitest";

import { getEventArtwork } from "../lib/artwork.js";
import { anEvent } from "./helpers.jsx";

test("S5-03 gives an event the same artwork every time, chosen by its category", () => {
  const sports = anEvent({ category: "sports", code: "KAB-09" });

  const first = getEventArtwork(sports);

  expect(getEventArtwork({ ...sports })).toEqual(first);
  expect(first.src).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/);
  expect(first.fallback).toContain("gradient");
  expect(getEventArtwork({ ...sports, category: "theatre" }).src).not.toBe(first.src);
});

test("S5-03 still finds artwork for an unknown category", () => {
  expect(getEventArtwork({ code: "X", category: "polo" }).src).toContain("unsplash");
});
