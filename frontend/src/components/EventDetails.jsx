import { useEffect, useRef, useState } from "react";

import { titled } from "../lib/categories.js";
import { hasStarted, money, when } from "../lib/format.js";
import BookingForm from "./BookingForm.jsx";
import Stamp from "./Stamp.jsx";

/** A native modal dialog: focus trap and Escape come with it. */
export default function EventDetails({ event, book, onChanged, onClose }) {
  const dialog = useRef(null);
  const [opener] = useState(() => document.activeElement);
  useEffect(() => {
    dialog.current.showModal();
    // Not autoFocus: that runs before the dialog is open, where a browser ignores it.
    if (book) dialog.current.querySelector("input")?.focus();
    return () => opener?.focus();
  }, []);

  const facts = [
    ["Date", when(event.starts_at)],
    ["Venue", event.venue],
    ["City", event.city ?? "Not listed"],
    ["Category", titled(event.category)],
    ["Price", money(event.price)],
    ["Seats", event.seats_available],
  ];

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="details-title"
      className="m-auto max-h-[90svh] w-[min(34rem,calc(100%-2rem))] overflow-y-auto overscroll-contain border-2 border-ink bg-paper p-6 text-ink backdrop:bg-ink/70"
    >
      <div className="flex items-start justify-between gap-4 border-b-2 border-dashed border-ink/40 pb-4">
        <h2 id="details-title" className="display min-w-0 text-4xl break-words">
          {event.name}
        </h2>
        <button type="button" className="btn btn-line text-base" onClick={onClose}>
          Close
        </button>
      </div>
      <dl className="mt-4 grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-3">
        {facts.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="tag">{label}</dt>
            <dd className="min-w-0 font-mono break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {hasStarted(event.starts_at) || event.seats_available === 0 ? (
        <p className="mt-6 text-center">
          <Stamp>{event.seats_available === 0 ? "Sold out" : "Started"}</Stamp>
        </p>
      ) : (
        <BookingForm event={event} onChanged={onChanged} />
      )}
    </dialog>
  );
}
