import { useState } from "react";

import { api } from "../api/client.js";
import EventForm from "../components/EventForm.jsx";
import LoadState from "../components/LoadState.jsx";
import { money, place, seats as seatCount, when } from "../lib/format.js";
import { useLoad } from "../lib/useLoad.js";

export default function AdminEvents() {
  const load = useLoad("/api/events");
  const { data: events, reload } = load;
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState({});
  const [busy, setBusy] = useState(false);

  /** Runs one change, reports it, and reloads. True when it worked. */
  async function change(path, options, done) {
    setBusy(true);
    setNotice({});
    let worked = true;
    try {
      await api(path, options);
      setNotice({ done });
    } catch (failure) {
      worked = false;
      setNotice({ error: failure.message });
    }
    setBusy(false);
    reload();
    return worked;
  }

  async function save(body) {
    const worked = editing
      ? await change(`/api/events/${editing.id}`, { method: "PUT", body }, `${body.name} saved.`)
      : await change("/api/events", { method: "POST", body }, `${body.name} created.`);
    if (worked) setEditing(null);
    return worked;
  }

  async function addSeats(submitted, event) {
    submitted.preventDefault();
    const form = submitted.target;
    const seats = Number(new FormData(form).get("seats"));
    const path = `/api/events/${event.id}/add-seats`;
    if (await change(path, { method: "POST", body: { seats } }, `${seats} seats added to ${event.name}.`)) form.reset();
  }

  function remove(event) {
    if (!window.confirm(`Delete ${event.name}? This cannot be undone.`)) return;
    if (editing?.id === event.id) setEditing(null);
    change(`/api/events/${event.id}`, { method: "DELETE" }, `${event.name} deleted.`);
  }

  function edit(event) {
    setEditing(event);
    window.scrollTo?.({ top: 0 });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="display text-6xl">Manage events</h1>
      <LoadState load={load} />
      {/* Sticky, so the result of a row action is visible without scrolling back up. */}
      <div className="sticky top-0 z-10 bg-paper py-2">
        {notice.error && (
          <p role="alert" className="error">
            {notice.error}
          </p>
        )}
        {notice.done && (
          <p role="status" className="border-2 border-ink px-3 py-2 font-medium break-words">
            {notice.done}
          </p>
        )}
      </div>
      <h2 className="display mb-3 text-3xl">{editing ? `Edit ${editing.code}` : "New event"}</h2>
      <EventForm key={editing?.id ?? "new"} event={editing} busy={busy} onSave={save} onCancel={() => setEditing(null)} />

      <h2 className="display mt-12 mb-3 text-3xl">Upcoming events</h2>
      {events?.length === 0 && <p className="border-2 border-dashed border-ink/40 p-6">No upcoming events yet.</p>}
      <ul className="divide-y-2 divide-dashed divide-ink/30 border-y-2 border-ink">
        {events?.map((event) => (
          <li key={event.id} className="flex flex-wrap items-end justify-between gap-4 py-4">
            <div className="min-w-0">
              <h3 className="display text-2xl break-words">{event.name}</h3>
              <p className="break-words">{place(event)}</p>
              <p className="font-mono text-sm break-words">
                <span className="font-bold">{event.code}</span>, {when(event.starts_at)}
              </p>
              <p className="font-mono text-sm tabular-nums">
                Price {money(event.price)}, {seatCount(event.seats_available)} left
              </p>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <form onSubmit={(submitted) => addSeats(submitted, event)} className="flex items-end gap-2">
                <label className="field-label">
                  <span className="sr-only">Seats to add to {event.code}</span>
                  <input
                    className="field w-28"
                    type="number"
                    name="seats"
                    placeholder="Seats…"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    autoComplete="off"
                    required
                  />
                </label>
                <button className="btn btn-line text-base" disabled={busy} aria-label={`Add seats to ${event.code}`}>
                  Add seats
                </button>
              </form>
              <button
                type="button"
                className="btn text-base"
                aria-label={`Edit ${event.code}`}
                onClick={() => edit(event)}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn-red text-base"
                aria-label={`Delete ${event.code}`}
                disabled={busy}
                onClick={() => remove(event)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
