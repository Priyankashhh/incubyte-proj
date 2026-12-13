import { useState } from "react";
import { Link } from "react-router-dom";

import BookingStub from "../components/BookingStub.jsx";
import LoadState from "../components/LoadState.jsx";
import { useLoad } from "../lib/useLoad.js";

export default function MyBookings() {
  const load = useLoad("/api/bookings/me");
  const { data, reload } = load;
  const [actionError, setActionError] = useState("");
  const confirmed = data?.filter((booking) => booking.status === "confirmed") ?? [];
  const cancelled = data?.filter((booking) => booking.status === "cancelled") ?? [];

  const stubs = (bookings) => (
    <ul className="mt-6 grid gap-6 lg:grid-cols-2">
      {bookings.map((booking) => (
        <li key={booking.id}>
          <BookingStub booking={booking} onChanged={reload} onError={setActionError} />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="headline text-4xl sm:text-5xl">My bookings</h1>
      {data && (
        <dl className="mt-5 flex flex-wrap gap-3">
          {[
            ["Confirmed passes", confirmed.length],
            ["Cancelled", cancelled.length],
          ].map(([label, count]) => (
            <div key={label} className="glass min-w-40 rounded-2xl px-5 py-3">
              <dt className="text-sm font-semibold text-cream">{label}</dt>
              <dd className="font-mono text-3xl font-bold text-acid tabular-nums">{count}</dd>
            </div>
          ))}
        </dl>
      )}
      <LoadState load={load} />
      {actionError && (
        <p role="alert" className="error mt-6">
          {actionError}
        </p>
      )}
      {data?.length === 0 && (
        <p className="glass mt-6 rounded-3xl p-8">
          No tickets yet.{" "}
          <Link to="/" className="font-bold text-acid underline">
            Find an event
          </Link>
        </p>
      )}
      {confirmed.length > 0 && <section aria-label="Confirmed">{stubs(confirmed)}</section>}
      {cancelled.length > 0 && (
        <section aria-labelledby="cancelled-title" className="mt-12 border-t border-white/20 pt-6">
          <h2 id="cancelled-title" className="headline text-2xl">
            Cancelled bookings
          </h2>
          {stubs(cancelled)}
        </section>
      )}
    </div>
  );
}
