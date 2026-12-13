import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";

import { titled } from "../lib/categories.js";
import { money, place, when } from "../lib/format.js";
import Artwork from "./Artwork.jsx";
import Availability, { isClosed } from "./Availability.jsx";

function Slide({ event, onOpen }) {
  return (
    // The click is a mouse shortcut; keyboard users have the See More button.
    <article
      className="grid h-full cursor-pointer items-stretch gap-4 lg:grid-cols-[1.5fr_1fr] lg:gap-0"
      onClick={(click) => !click.target.closest("button") && onOpen(event)}
    >
      <Artwork event={event} className="min-h-64 rounded-3xl border border-white/15 sm:min-h-96">
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
          <span className="rounded-full bg-acid px-3 py-1 text-xs font-bold text-ink">{titled(event.category)}</span>
          <h2 className="poster mt-3 text-5xl break-words sm:text-7xl">{event.name}</h2>
        </div>
      </Artwork>
      <div className="lift self-center lg:-ml-6 lg:rotate-2">
        <div className="paper ticket px-7 py-6">
          <p className="tag" translate="no">
            {event.code}
          </p>
          <p className="mt-3 text-xl font-extrabold break-words">{place(event)}</p>
          <p className="mt-1 font-mono text-sm">{when(event.starts_at)}</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/35 pt-4">
            <span className="rounded-full bg-acid px-4 py-1 font-mono text-xl font-bold tabular-nums">
              {money(event.price)}
            </span>
            <Availability event={event} />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-acid flex-1 border-ink"
              aria-label={`Book Now: ${event.name}`}
              disabled={isClosed(event)}
              onClick={() => onOpen(event, { book: true })}
            >
              Book Now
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
    </article>
  );
}

/** A scroll-snap carousel of the next few events: swipe, or use the arrows and pills. */
export default function Hero({ events, onOpen }) {
  const [index, setIndex] = useState(0);
  const track = useRef(null);
  const slides = events?.slice(0, 4) ?? [];

  function show(next) {
    const wrapped = (next + slides.length) % slides.length;
    setIndex(wrapped);
    track.current.scrollTo?.({ left: wrapped * track.current.clientWidth, behavior: "smooth" });
  }

  function follow() {
    const { scrollLeft, clientWidth } = track.current;
    if (clientWidth) setIndex(Math.round(scrollLeft / clientWidth));
  }

  return (
    <section aria-label="Next up" className="mx-auto max-w-6xl px-4 pt-6">
      <h1 className="headline text-3xl sm:text-5xl">
        Your next <span className="text-acid">night out</span>
      </h1>
      {events?.length === 0 && (
        <p className="glass mt-6 rounded-3xl p-8 text-lg">No upcoming events yet. New shows are announced here first.</p>
      )}
      <ul
        ref={track}
        onScroll={follow}
        className="mt-5 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
      >
        {slides.map((event) => (
          <li key={event.id} className="w-full shrink-0 snap-start px-1 pb-6">
            <Slide event={event} onOpen={onOpen} />
          </li>
        ))}
      </ul>
      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button type="button" className="btn size-11 px-0" aria-label="Previous spotlight" onClick={() => show(index - 1)}>
            <ChevronLeft aria-hidden="true" />
          </button>
          {slides.map((event, position) => (
            <button
              key={event.id}
              type="button"
              aria-label={`Show spotlight ${position + 1}`}
              aria-current={position === index}
              onClick={() => show(position)}
              className="grid h-11 place-items-center px-1"
            >
              <span className={`block h-2 rounded-full transition-[width] ${position === index ? "w-8 bg-acid" : "w-2 bg-white/40"}`} />
            </button>
          ))}
          <button type="button" className="btn size-11 px-0" aria-label="Next spotlight" onClick={() => show(index + 1)}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
