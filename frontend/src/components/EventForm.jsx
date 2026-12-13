import { CATEGORIES, titled } from "../lib/categories.js";
import { toLocalInput } from "../lib/format.js";

const OPTIONAL = ["city", "artist_name", "artist_bio"];

/** Creates an event, or edits `event`. Seats are set once: later top-ups go through add-seats. */
export default function EventForm({ event, busy, onSave, onCancel }) {
  async function submit(submitted) {
    submitted.preventDefault();
    const form = submitted.target;
    const body = Object.fromEntries(new FormData(form));
    body.starts_at = new Date(body.starts_at).toISOString();
    if (!event) body.seats_available = Number(body.seats_available);
    for (const name of OPTIONAL) body[name] = body[name].trim() || null;
    if ((await onSave(body)) && !event) form.reset();
  }

  const input = (label, name, props) => (
    <label className="field-label">
      {label}
      <input className="field" name={name} autoComplete="off" defaultValue={event?.[name] ?? ""} {...props} />
    </label>
  );

  return (
    <form onSubmit={submit} className="grid gap-4 border-2 border-ink bg-newsprint p-4 sm:grid-cols-2">
      {input("Code", "code", { required: true, maxLength: 50, spellCheck: false })}
      {input("Name", "name", { required: true, maxLength: 200 })}
      {input("Venue", "venue", { required: true, maxLength: 200 })}
      {input("City", "city", { maxLength: 100 })}
      <label className="field-label">
        Category
        <select className="field bg-paper" name="category" defaultValue={event?.category ?? "concert"}>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {titled(category)}
            </option>
          ))}
        </select>
      </label>
      {input("Starts at", "starts_at", {
        type: "datetime-local",
        required: true,
        defaultValue: event ? toLocalInput(event.starts_at) : "",
      })}
      {input("Price", "price", { type: "number", required: true, min: 0, step: "0.01", inputMode: "decimal" })}
      {!event &&
        input("Seats", "seats_available", { type: "number", required: true, min: 0, step: 1, inputMode: "numeric" })}
      {input("Artist name", "artist_name", { maxLength: 100 })}
      <label className="field-label sm:col-span-2">
        Artist bio
        <textarea className="field" name="artist_bio" rows={3} maxLength={2000} defaultValue={event?.artist_bio ?? ""} />
      </label>
      <div className="flex gap-3 sm:col-span-2">
        <button className="btn btn-red" disabled={busy}>
          {event ? "Save changes" : "Create event"}
        </button>
        {event && (
          <button type="button" className="btn btn-line" onClick={onCancel}>
            Stop editing
          </button>
        )}
      </div>
    </form>
  );
}
