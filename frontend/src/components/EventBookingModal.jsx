import { X } from "lucide-react";

import { titled } from "../lib/categories.js";
import { money, when } from "../lib/format.js";
import Artwork from "./Artwork.jsx";
import Availability, { isClosed } from "./Availability.jsx";
import BookingForm from "./BookingForm.jsx";
import Modal from "./Modal.jsx";
import Policy from "./Policy.jsx";

export default function EventBookingModal({ event, book, onChanged, onClose }) {
  const facts = [
    ["Date", when(event.starts_at)],
    ["Venue", event.venue],
    ["City", event.city ?? "Not listed"],
    ["Category", titled(event.category)],
    ["Code", event.code],
    ["Price", money(event.price)],
    ["Seats left", event.seats_available],
  ];

  return (
    <Modal titleId="details-title" initialFocus={book ? "input" : undefined} onClose={onClose}>
      <Artwork event={event} className="h-44 sm:h-56">
        <button type="button" className="btn absolute top-3 right-3 bg-night/70" onClick={onClose}>
          <X aria-hidden="true" className="size-4" />
          Close
        </button>
        <h2 id="details-title" className="poster absolute inset-x-0 bottom-0 px-6 text-4xl break-words sm:text-5xl">
          {event.name}
        </h2>
      </Artwork>
      <div className="p-6">
        <dl className="grid gap-3 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label} className="flex min-w-0 flex-col items-start gap-1">
              <dt className="tag">{label}</dt>
              <dd className="max-w-full font-mono text-sm break-words">{value}</dd>
            </div>
          ))}
        </dl>
        {event.artist_name && (
          <div className="glass mt-5 rounded-2xl p-4">
            <h3 className="font-bold text-acid">{event.artist_name}</h3>
            {event.artist_bio && <p className="mt-1 text-sm break-words text-cream">{event.artist_bio}</p>}
          </div>
        )}
        {isClosed(event) && (
          <p className="mt-5">
            <Availability event={event} />
          </p>
        )}
        <BookingForm event={event} onChanged={onChanged} />
        <Policy className="mt-4" />
      </div>
    </Modal>
  );
}
