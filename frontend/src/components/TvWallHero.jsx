import { motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";

import { money, place, when } from "../lib/format.js";
import Artwork from "./Artwork.jsx";
import Availability, { isClosed } from "./Availability.jsx";

/** A tube switching on: a bright line that opens into the picture. */
function PowerOn({ delay, className = "", children }) {
  return (
    <div className={`crt-screen ${className}`}>
      <motion.div
        className="h-full"
        initial={{ scaleY: 0.02, scaleX: 0.7, opacity: 0 }}
        animate={{ scaleY: 1, scaleX: 1, opacity: 1 }}
        transition={{ delay, duration: 0.45, ease: "easeOut" }}
      >
        {children}
      </motion.div>
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-0.5 bg-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ delay, duration: 0.35 }}
      />
    </div>
  );
}

function MainTv({ event, onOpen }) {
  return (
    // The click is a mouse shortcut; keyboard users have the See More button.
    <article className="crt cursor-pointer" onClick={(click) => !click.target.closest("button") && onOpen(event)}>
      <PowerOn delay={0.1} className="min-h-[24rem]">
        <Artwork event={event} className="flex h-full min-h-[24rem] flex-col justify-between p-4 sm:p-6">
          <p className="relative self-end rounded-md bg-acid px-3 py-1 font-mono text-xs font-bold text-ink uppercase">
            Live on air
          </p>
          <div className="relative">
            <h2 className="poster text-4xl break-words sm:text-5xl">{event.name}</h2>
            <p className="mt-2 font-semibold break-words">{place(event)}</p>
            <p className="font-mono text-sm text-cream">{when(event.starts_at)}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-acid px-3 py-1 font-mono font-bold text-ink tabular-nums">
                {money(event.price)}
              </span>
              <Availability event={event} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn btn-acid"
                aria-label={`Book Now: ${event.name}`}
                disabled={isClosed(event)}
                onClick={() => onOpen(event, { book: true })}
              >
                Book Now
              </button>
              <button
                type="button"
                className="btn bg-night/70"
                aria-label={`See more about ${event.name}`}
                onClick={() => onOpen(event)}
              >
                See More
              </button>
            </div>
          </div>
        </Artwork>
      </PowerOn>
      <div aria-hidden="true" className="crt-panel">
        <span className="crt-knob" />
        <span className="crt-knob" />
        <span className="crt-grille" />
      </div>
    </article>
  );
}

function SideTv({ event, delay, className, onSelect }) {
  return (
    <button
      type="button"
      className={`crt block w-full text-left transition-transform hover:scale-105 ${className}`}
      aria-label={`Put ${event.name} on the main screen`}
      onClick={onSelect}
    >
      <PowerOn delay={delay}>
        <Artwork event={event} className="flex aspect-[4/3] items-end p-2">
          <span className="poster relative line-clamp-2 text-base break-words text-white sm:text-xl">{event.name}</span>
        </Artwork>
      </PowerOn>
    </button>
  );
}

// Where the side TVs sit on a wide screen: left, right, then under the left one.
const SIDE_PLACES = [
  "lg:col-start-1 lg:row-start-1 lg:self-end lg:-rotate-2",
  "lg:col-start-3 lg:row-start-1 lg:row-span-2 lg:self-center lg:rotate-2",
  "lg:col-start-1 lg:row-start-2 lg:self-start lg:rotate-1",
];

/** The next few shows on a wall of old televisions; pick a side TV to put it on air. */
export default function TvWallHero({ events, admin, onOpen }) {
  const [selected, setSelected] = useState(null);
  const slides = events?.slice(0, 4) ?? [];
  const main = slides.find((event) => event.id === selected) ?? slides[0];
  const sides = slides.filter((event) => event !== main);

  return (
    <section aria-label="Next up" className="mx-auto max-w-6xl px-4 pt-6">
      <h1 className="headline text-3xl sm:text-5xl">
        Your next <span className="text-acid">night out</span>
      </h1>

      {events?.length === 0 && (
        <div className="crt mx-auto mt-6 max-w-2xl">
          <div className="crt-screen static-noise flex min-h-64 flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="relative rounded-md bg-night/85 px-4 py-2 font-mono text-sm font-bold">
              No upcoming events yet. New shows are announced here first.
            </p>
            {admin && (
              <Link to="/admin" className="btn btn-acid relative">
                Open Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}

      {main && (
        <div className="mt-6 grid grid-cols-3 gap-3 lg:grid-cols-[1fr_2.4fr_1fr] lg:grid-rows-2 lg:gap-5">
          <div className="col-span-3 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <MainTv key={main.id} event={main} onOpen={onOpen} />
          </div>
          {sides.map((event, index) => (
            <SideTv
              key={event.id}
              event={event}
              delay={0.3 + index * 0.18}
              className={SIDE_PLACES[index]}
              onSelect={() => setSelected(event.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
