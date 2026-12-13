import { hasStarted, seats } from "../lib/format.js";
import Stamp from "./Stamp.jsx";

export const isClosed = (event) => event.seats_available === 0 || hasStarted(event.starts_at);

/** Seats left, or the rubber stamp that says why none can be booked. */
export default function Availability({ event }) {
  if (event.seats_available === 0) return <Stamp>Sold out</Stamp>;
  if (hasStarted(event.starts_at)) return <Stamp>Started</Stamp>;
  return <span className="font-mono text-sm font-bold">{`${seats(event.seats_available)} left`}</span>;
}
