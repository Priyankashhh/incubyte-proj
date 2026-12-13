import { motion } from "framer-motion";

import { money, place, when } from "../lib/format.js";
import Artwork from "./Artwork.jsx";
import Availability, { isClosed } from "./Availability.jsx";

/** A gig poster that lifts when you point at it. */
export default function PosterCard({ event, onOpen }) {
  return (
    // The click is a mouse shortcut; keyboard users have the See More button.
    <motion.article
      whileHover={{ scale: 1.03, y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onClick={(click) => !click.target.closest("button") && onOpen(event)}
      className="h-full cursor-pointer rounded-3xl shadow-2xl shadow-black/50"
    >
      <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-[rgb(255_220_160/0.14)] bg-[#1c1214] text-white">
        <Artwork event={event} className="aspect-[4/3]">
          <p className="absolute top-3 left-3 rounded-full border border-amber-400/25 bg-amber-950/85 px-3 py-1 font-mono text-xs font-bold text-amber-200">
            {when(event.starts_at)}
          </p>
          <h3 className="poster absolute inset-x-0 bottom-0 p-4 text-3xl break-words text-white">{event.name}</h3>
        </Artwork>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <p className="font-semibold break-words text-[#e3c08d]">{place(event)}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed amber-200/20 pt-3">
            <span className="amber rounded-full border px-3 py-1 font-mono font-bold tabular-nums">{money(event.price)}</span>
            <Availability event={event} />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-acid flex-1"
              aria-label={`${event.seats_available === 0 ? "Sold Out:" : "Book"} ${event.name}`}
              disabled={isClosed(event)}
              onClick={() => onOpen(event, { book: true })}
            >
              {event.seats_available === 0 ? "Sold Out" : "Book"}
            </button>
            <button
              type="button"
              className="btn flex-1"
              aria-label={`See more about ${event.name}`}
              onClick={() => onOpen(event)}
            >
              See More
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
