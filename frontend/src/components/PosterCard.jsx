import { motion } from "framer-motion";

import { money, place, when } from "../lib/format.js";
import Artwork from "./Artwork.jsx";
import Availability, { isClosed } from "./Availability.jsx";

/** A collectible gig poster: slightly tilted until you pick it up. */
export default function PosterCard({ event, tilt, onOpen }) {
  return (
    // The click is a mouse shortcut; keyboard users have the See More button.
    <motion.article
      initial={{ rotate: tilt }}
      animate={{ rotate: tilt }}
      whileHover={{ scale: 1.03, rotate: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onClick={(click) => !click.target.closest("button") && onOpen(event)}
      className="h-full cursor-pointer rounded-3xl shadow-2xl shadow-black/50"
    >
      <div className="paper flex h-full flex-col overflow-hidden rounded-3xl">
        <Artwork event={event} className="aspect-[4/3]">
          <p className="absolute top-3 left-3 rounded-full bg-acid px-3 py-1 font-mono text-xs font-bold text-ink">
            {when(event.starts_at)}
          </p>
          <h3 className="poster absolute inset-x-0 bottom-0 p-4 text-3xl break-words text-white">{event.name}</h3>
        </Artwork>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <p className="font-semibold break-words">{place(event)}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/35 pt-3">
            <span className="font-mono text-lg font-bold tabular-nums">{money(event.price)}</span>
            <Availability event={event} />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-acid flex-1 border-ink"
              aria-label={`Book ${event.name}`}
              disabled={isClosed(event)}
              onClick={() => onOpen(event, { book: true })}
            >
              Book
            </button>
            <button
              type="button"
              className="btn flex-1 border-ink bg-ink hover:text-acid"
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
