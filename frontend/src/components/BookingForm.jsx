import { useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api/client.js";
import { bookingRef, totalFor } from "../lib/format.js";

export default function BookingForm({ event, autoFocus, onChanged }) {
  const [value, setValue] = useState("1");
  const [error, setError] = useState("");
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const tickets = Number(value);
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= event.seats_available;

  async function submit(submitted) {
    submitted.preventDefault();
    setRef("");
    if (!valid) return setError(`Choose a whole number from 1 to ${event.seats_available}.`);
    setError("");
    setBusy(true);
    try {
      const booking = await api(`/api/events/${event.id}/book`, { method: "POST", body: { tickets } });
      setRef(bookingRef(booking, event.code));
    } catch (failure) {
      setError(failure.message);
    }
    setBusy(false);
    onChanged(); // either way the seats on screen may be out of date
  }

  return (
    <form onSubmit={submit} noValidate className="mt-5 border-t-2 border-dashed border-ink/40 pt-4">
      <label className="field-label">
        Tickets
        <input
          className="field w-32 font-mono"
          type="number"
          inputMode="numeric"
          name="tickets"
          autoComplete="off"
          min="1"
          max={event.seats_available}
          autoFocus={autoFocus}
          value={value}
          onChange={(change) => setValue(change.target.value)}
        />
      </label>
      <p className="my-3 font-mono text-xl font-bold tabular-nums">
        Total {valid ? totalFor(event.price, tickets) : "0.00"}
      </p>
      {error && (
        <p role="alert" className="error mb-3">
          {error}
        </p>
      )}
      {ref && (
        <p role="status" className="mb-3 border-2 border-ink p-3">
          Booked. Your reference is <strong className="font-mono">{ref}</strong>.{" "}
          <Link to="/bookings" className="font-bold underline">
            See your ticket
          </Link>
        </p>
      )}
      <button className="btn btn-red w-full" disabled={busy}>
        {busy ? "Booking…" : "Confirm booking"}
      </button>
    </form>
  );
}
