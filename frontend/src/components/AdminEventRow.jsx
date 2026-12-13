import { Plus } from "lucide-react";
import { useState } from "react";

import { money, place, seats as seatCount, when } from "../lib/format.js";

/** One event with its quick actions; adding seats and deleting both open in place. */
export default function AdminEventRow({ event, busy, onAddSeats, onEdit, onDelete }) {
  const [mode, setMode] = useState("");

  async function add(submitted) {
    submitted.preventDefault();
    if (await onAddSeats(Number(new FormData(submitted.target).get("seats")))) setMode("");
  }

  return (
    <li className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
      <div className="min-w-0">
        <h3 className="text-lg font-bold break-words">{event.name}</h3>
        <p className="text-sm break-words text-cream">{place(event)}</p>
        <p className="font-mono text-xs break-words text-cream">
          <span className="font-bold text-acid">{event.code}</span>, {when(event.starts_at)}
        </p>
        <p className="font-mono text-xs tabular-nums">
          Price {money(event.price)}, {seatCount(event.seats_available)} left
        </p>
      </div>
      {mode === "seats" && (
        <form onSubmit={add} className="flex items-center gap-2">
          <input
            className="field mt-0 w-32"
            type="number"
            name="seats"
            aria-label={`Seats to add to ${event.code}`}
            placeholder="Seats…"
            min="1"
            step="1"
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            required
          />
          <button className="btn btn-acid" disabled={busy}>
            Add
          </button>
          <button type="button" className="btn" onClick={() => setMode("")}>
            Close
          </button>
        </form>
      )}
      {mode === "delete" && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold">Delete for good?</p>
          <button
            type="button"
            className="btn border-[#ff8f8f] bg-stamp"
            aria-label={`Confirm delete ${event.code}`}
            disabled={busy}
            onClick={() => {
              setMode("");
              onDelete();
            }}
          >
            Delete
          </button>
          <button type="button" className="btn" aria-label={`Keep ${event.code}`} autoFocus onClick={() => setMode("")}>
            Keep
          </button>
        </div>
      )}
      {!mode && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" aria-label={`Add seats to ${event.code}`} onClick={() => setMode("seats")}>
            <Plus aria-hidden="true" className="size-4" />
            Add Seats
          </button>
          <button type="button" className="btn" aria-label={`Edit ${event.code}`} onClick={onEdit}>
            Edit
          </button>
          <button type="button" className="btn" aria-label={`Delete ${event.code}`} onClick={() => setMode("delete")}>
            Delete
          </button>
        </div>
      )}
    </li>
  );
}
