import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { aBooking, mockApi, renderApp } from "./helpers.jsx";

// A drawn QR cannot be read back in jsdom, so capture what it is asked to encode.
vi.mock("qrcode.react", () => ({
  QRCodeSVG: ({ value }) => <svg data-testid="qr" data-value={value} />,
}));

const section = async (name) => within(await screen.findByRole("region", { name }));
const past = new Date(Date.now() - 1000).toISOString();
const cancelled = aBooking({ id: 8, status: "cancelled", event: { name: "Old Show" } });

function open(routes) {
  const calls = mockApi(routes);
  const user = userEvent.setup();
  renderApp("/bookings", { role: "user" });
  return { calls, user };
}

test("S5-08 shows a ticket stub with event info, locked total, reference and QR", async () => {
  open({ "GET /api/bookings/me": [aBooking()] });

  const stub = within(await (await section("Confirmed")).findByRole("article"));

  for (const text of ["Event 1", "Town Hall", "2 seats", "₹998.00", "TKT-EV-1-000007"]) {
    expect(stub.getByText(text)).toBeTruthy();
  }
  expect(stub.getByTestId("qr").dataset.value).toBe("TKT-EV-1-000007");
});

test("S5-08 keeps cancelled bookings apart, stamped and without a QR", async () => {
  open({ "GET /api/bookings/me": [aBooking(), cancelled] });

  const gone = await section("Cancelled bookings");

  expect(gone.getByText("Old Show")).toBeTruthy();
  expect(gone.getByText("Cancelled")).toBeTruthy();
  expect(gone.queryByTestId("qr")).toBeNull();
  expect((await section("Confirmed")).getAllByRole("article")).toHaveLength(1);
});

test("S5-08 invites a booking when there is none", async () => {
  open({ "GET /api/bookings/me": [] });

  expect(await screen.findByRole("link", { name: "Find an event" })).toBeTruthy();
});

test("S5-09 offers Cancel only while the event has not started", async () => {
  open({ "GET /api/bookings/me": [aBooking(), aBooking({ id: 9, event: { starts_at: past } }), cancelled] });

  await screen.findByRole("region", { name: "Cancelled bookings" });

  expect(screen.getAllByRole("button", { name: /^Cancel booking/ })).toHaveLength(1);
});

test("S5-09 cancels once confirmed, with the button disabled while it runs", async () => {
  let finish;
  let status = "confirmed";
  const { calls, user } = open({
    "GET /api/bookings/me": () => [aBooking({ status })],
    "POST /api/bookings/7/cancel": () => new Promise((resolve) => (finish = resolve)),
  });
  const ask = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValue(true);
  const button = await screen.findByRole("button", { name: "Cancel booking TKT-EV-1-000007" });

  await user.click(button); // declined
  expect(calls.filter((call) => call.method === "POST")).toHaveLength(0);
  await user.click(button);

  expect(button.disabled).toBe(true);
  status = "cancelled";
  finish(aBooking({ status }));
  expect(await screen.findByRole("region", { name: "Cancelled bookings" })).toBeTruthy();
  expect(ask).toHaveBeenCalledTimes(2);
});

test("S5-11 shows why a cancel was refused", async () => {
  const { user } = open({
    "GET /api/bookings/me": [aBooking()],
    "POST /api/bookings/7/cancel": [400, { detail: "Event has already started" }],
  });
  vi.spyOn(window, "confirm").mockReturnValue(true);

  await user.click(await screen.findByRole("button", { name: /^Cancel booking/ }));

  expect((await screen.findByRole("alert")).textContent).toBe("Event has already started");
});

test("S5-08 counts confirmed and cancelled passes", async () => {
  open({ "GET /api/bookings/me": [aBooking(), aBooking({ id: 9 }), cancelled] });

  await section("Confirmed");

  const count = (label) => screen.getByText(label, { selector: "dt" }).nextSibling.textContent;
  expect(count("Confirmed passes")).toBe("2");
  expect(count("Cancelled")).toBe("1");
});
