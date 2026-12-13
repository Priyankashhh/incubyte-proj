import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api/client.js";
import { bookingRef, money, totalFor } from "../lib/format.js";
import { isClosed } from "./Availability.jsx";

export default function BookingForm({ event, onChanged }) {
  const [value, setValue] = useState("1");
  const [error, setError] = useState("");
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const max = event.seats_available;
  const closed = isClosed(event);
  const tickets = Number(value);
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= max;

  const step = (by) => setValue(String(Math.min(max, Math.max(1, Math.trunc(tickets || 0) + by))));

  async function submit(submitted) {
    submitted.preventDefault();
    setRef("");
    if (!valid) return setError(`Choose a whole number from 1 to ${max}.`);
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
    <form onSubmit={submit} noValidate className="mt-4 border-t border-dashed border-white/30 pt-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <label htmlFor="tickets" className="field-label">
            Tickets
          </label>
          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              className="btn size-11 px-0"
              aria-label="Remove one ticket"
              disabled={closed || tickets <= 1}
              onClick={() => step(-1)}
            >
              <Minus aria-hidden="true" className="size-4" />
            </button>
            <input
              id="tickets"
              className="field mt-0 w-20 text-center font-mono [appearance:textfield]"
              type="number"
              inputMode="numeric"
              name="tickets"
              autoComplete="off"
              min="1"
              max={max}
              disabled={closed}
              value={value}
              onChange={(change) => setValue(change.target.value)}
            />
            <button
              type="button"
              className="btn size-11 px-0"
              aria-label="Add one ticket"
              disabled={closed || tickets >= max}
              onClick={() => step(1)}
            >
              <Plus aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
        <p className="font-mono text-2xl font-bold text-acid tabular-nums">
          Total {valid && !closed ? totalFor(event.price, tickets) : money(0)}
        </p>
      </div>
      {error && (
        <p role="alert" className="error mt-3">
          {error}
        </p>
      )}
      {ref && (
        <div
          role="status"
          // The dialog scrolls, so bring the ticket link into view.
          ref={(node) => node?.scrollIntoView?.({ block: "nearest" })}
          className="mt-3 rounded-2xl border border-acid bg-acid/10 p-4">
          <p>
            Booked. Your reference is <strong className="font-mono">{ref}</strong>.
          </p>
          <Link to="/bookings" className="btn btn-acid mt-3">
            View My Ticket Stub
          </Link>
        </div>
      )}
      <button className="btn btn-acid mt-4 w-full text-base" disabled={busy || closed}>
        {busy ? "Booking…" : "Confirm Booking"}
      </button>
    </form>
  );
}
