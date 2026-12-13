import { useState } from "react";
import { Link } from "react-router-dom";

import BookingStub from "../components/BookingStub.jsx";
import LoadState from "../components/LoadState.jsx";
import Policy from "../components/Policy.jsx";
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
        <div className="glass mx-auto mt-8 flex max-w-xl flex-col items-center gap-4 rounded-3xl p-8 text-center">
          <svg aria-hidden="true" viewBox="0 0 96 56" className="w-32 text-amber-200" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 4h88v16a8 8 0 0 0 0 16v16H4V36a8 8 0 0 0 0-16z" />
            <path d="M66 6v44" strokeDasharray="4 5" />
            <path d="M16 20h36M16 30h28M16 40h18M74 18v20M80 18v20" />
          </svg>
          <h2 className="headline text-2xl">No passes in your wallet yet</h2>
          <Policy />
          <Link to="/" className="btn btn-acid">
            Explore Events
          </Link>
        </div>
      )}
      {data?.length > 0 && <Policy className="mt-5" />}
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
