import { hasStarted, money, place, seats, when } from "../lib/format.js";
import Stamp from "./Stamp.jsx";

export default function TicketCard({ event, onOpen }) {
  const started = hasStarted(event.starts_at);
  const soldOut = event.seats_available === 0;
  return (
    // The click is a mouse shortcut; keyboard users have the See more button.
    <article
      className="lift h-full cursor-pointer"
      onClick={(click) => !click.target.closest("button") && onOpen(event)}
    >
      <div className="paper ticket flex h-full flex-col bg-paper sm:flex-row">
        <div className="min-w-0 flex-1 py-5 pr-4 pl-6">
          <p className="font-mono text-xs font-bold text-oxblood" translate="no">
            {event.code}
          </p>
          <h3 className="display mt-1 text-3xl break-words">{event.name}</h3>
          <p className="mt-2 break-words">{place(event)}</p>
          <p className="mt-1 font-mono text-sm">{when(event.starts_at)}</p>
        </div>
        <div className="tear flex flex-col items-start justify-center gap-2 px-6 py-4 sm:w-44 sm:items-stretch sm:px-5 sm:text-center">
          <p className="font-mono text-2xl font-bold tabular-nums">
            <span className="sr-only">Price </span>
            <span>{money(event.price)}</span>
          </p>
          {soldOut || started ? (
            <p className="self-center">
              <Stamp>{soldOut ? "Sold out" : "Started"}</Stamp>
            </p>
          ) : (
            <p className="font-mono text-xs">{`${seats(event.seats_available)} left`}</p>
          )}
          <button
            type="button"
            className="btn btn-red"
            aria-label={`Book ${event.name}`}
            disabled={soldOut || started}
            onClick={() => onOpen(event, { book: true })}
          >
            Book
          </button>
          <button
            type="button"
            className="min-h-9 text-sm font-bold underline underline-offset-4"
            aria-label={`See more about ${event.name}`}
            onClick={() => onOpen(event)}
          >
            See more
          </button>
        </div>
      </div>
    </article>
  );
}
