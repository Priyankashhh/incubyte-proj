import { Plus } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { api } from "../api/client.js";
import AdminEventRow from "../components/AdminEventRow.jsx";
import EventFormModal from "../components/EventFormModal.jsx";
import LoadState from "../components/LoadState.jsx";
import { useLoad } from "../lib/useLoad.js";

export default function AdminEvents() {
  const load = useLoad("/api/events");
  const { data: events, reload } = load;
  const location = useLocation();
  const navigate = useNavigate();
  // null: closed. {}: creating. {event}: editing.
  const [form, setForm] = useState(location.state?.create ? {} : null);
  const [notice, setNotice] = useState({});
  const [busy, setBusy] = useState(false);

  const stats = [
    ["Upcoming events", events?.length],
    ["Seats available", events?.reduce((sum, event) => sum + event.seats_available, 0)],
    ["Sold-out events", events?.filter((event) => event.seats_available === 0).length],
  ];

  /** Runs one change and reloads. Returns the server's message when it fails. */
  async function change(path, options, done) {
    setBusy(true);
    setNotice({});
    let failure;
    try {
      await api(path, options);
      setNotice({ done });
    } catch (error) {
      failure = error.message;
    }
    setBusy(false);
    reload();
    return failure;
  }

  async function report(path, options, done) {
    const failure = await change(path, options, done);
    if (failure) setNotice({ error: failure });
    return !failure;
  }

  function close() {
    setForm(null);
    // Forget "create" so a refresh does not reopen the modal.
    if (location.state?.create) navigate(".", { replace: true });
  }

  /** The modal shows the failure itself: the page behind it is inert. */
  async function save(body) {
    const { event } = form;
    const failure = event
      ? await change(`/api/events/${event.id}`, { method: "PUT", body }, `${body.name} saved.`)
      : await change("/api/events", { method: "POST", body }, `${body.name} created.`);
    if (!failure) close();
    return failure;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="headline text-4xl sm:text-5xl">Manage events</h1>
        <button type="button" className="btn btn-acid" onClick={() => setForm({})}>
          <Plus aria-hidden="true" className="size-4" />
          Create Event
        </button>
      </div>
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="glass rounded-2xl p-4">
            <dt className="text-sm font-semibold text-cream">{label}</dt>
            <dd className="font-mono text-3xl font-bold text-acid tabular-nums">{value ?? "-"}</dd>
          </div>
        ))}
      </dl>
      <LoadState load={load} />
      {/* Sticky below the nav, so the result of a row action is visible without scrolling. */}
      <div className="sticky top-20 z-10 py-3">
        {notice.error && (
          <p role="alert" className="error bg-night">
            {notice.error}
          </p>
        )}
        {notice.done && (
          <p role="status" className="rounded-xl border border-acid bg-night px-3 py-2 font-semibold break-words">
            {notice.done}
          </p>
        )}
      </div>
      <h2 className="headline mb-3 text-2xl">Upcoming events</h2>
      {events?.length === 0 && <p className="glass rounded-3xl p-8">No upcoming events yet.</p>}
      <ul className="space-y-3">
        {events?.map((event) => (
          <AdminEventRow
            key={event.id}
            event={event}
            busy={busy}
            onEdit={() => setForm({ event })}
            onDelete={() => report(`/api/events/${event.id}`, { method: "DELETE" }, `${event.name} deleted.`)}
            onAddSeats={(seats) =>
              report(
                `/api/events/${event.id}/add-seats`,
                { method: "POST", body: { seats } },
                `${seats} seats added to ${event.name}.`,
              )
            }
          />
        ))}
      </ul>
      {form && <EventFormModal event={form.event} onSave={save} onClose={close} />}
    </div>
  );
}
