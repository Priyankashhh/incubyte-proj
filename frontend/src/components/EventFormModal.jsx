import { useState } from "react";

import { CATEGORIES, titled } from "../lib/categories.js";
import { toLocalInput } from "../lib/format.js";
import Modal from "./Modal.jsx";

const OPTIONAL = ["city", "artist_name", "artist_bio"];

/** Creates an event, or edits `event`. Seats are set once: later top-ups go through add-seats. */
export default function EventFormModal({ event, onSave, onClose }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(submitted) {
    submitted.preventDefault();
    const body = Object.fromEntries(new FormData(submitted.target));
    body.starts_at = new Date(body.starts_at).toISOString();
    if (!event) body.seats_available = Number(body.seats_available);
    for (const name of OPTIONAL) body[name] = body[name].trim() || null;
    setError("");
    setBusy(true);
    const failure = await onSave(body);
    if (failure) {
      setError(failure);
      setBusy(false);
    }
  }

  const input = (label, name, props) => (
    <label className="field-label">
      {label}
      <input className="field" name={name} autoComplete="off" defaultValue={event?.[name] ?? ""} {...props} />
    </label>
  );

  return (
    <Modal titleId="form-title" initialFocus="input" onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 p-6 sm:grid-cols-2">
        <h2 id="form-title" className="headline text-2xl sm:col-span-2">
          {event ? `Edit ${event.code}` : "Create event"}
        </h2>
        {input("Code", "code", { required: true, maxLength: 50, spellCheck: false })}
        {input("Name", "name", { required: true, maxLength: 200 })}
        {input("Venue", "venue", { required: true, maxLength: 200 })}
        {input("City", "city", { maxLength: 100 })}
        <label className="field-label">
          Category
          <select className="field" name="category" defaultValue={event?.category ?? "concert"}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {titled(category)}
              </option>
            ))}
          </select>
        </label>
        {input("Starts At", "starts_at", {
          type: "datetime-local",
          required: true,
          defaultValue: event ? toLocalInput(event.starts_at) : "",
        })}
        {input("Price", "price", { type: "number", required: true, min: 0, step: "0.01", inputMode: "decimal" })}
        {!event &&
          input("Initial Seats", "seats_available", {
            type: "number",
            required: true,
            min: 0,
            step: 1,
            inputMode: "numeric",
          })}
        {input("Artist Name", "artist_name", { maxLength: 100 })}
        <label className="field-label sm:col-span-2">
          Artist Bio
          <textarea className="field" name="artist_bio" rows={3} maxLength={2000} defaultValue={event?.artist_bio ?? ""} />
        </label>
        {error && (
          <p role="alert" className="error sm:col-span-2">
            {error}
          </p>
        )}
        <div className="flex gap-3 sm:col-span-2">
          <button className="btn btn-acid" disabled={busy}>
            {event ? "Save changes" : "Publish Event"}
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
