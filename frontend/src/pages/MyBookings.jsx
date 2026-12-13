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
      <h1 className="display text-6xl">My bookings</h1>
      <LoadState load={load} />
      {actionError && (
        <p role="alert" className="error mt-6">
          {actionError}
        </p>
      )}
      {data?.length === 0 && (
        <p className="mt-6 border-2 border-dashed border-ink/40 p-6">
          No tickets yet.{" "}
          <Link to="/" className="font-bold underline">
            Find an event
          </Link>
        </p>
      )}
      {confirmed.length > 0 && <section aria-label="Confirmed">{stubs(confirmed)}</section>}
      {cancelled.length > 0 && (
        <section aria-labelledby="cancelled-title" className="mt-12 border-t-2 border-ink pt-6">
          <h2 id="cancelled-title" className="display text-3xl">
            Cancelled bookings
          </h2>
          {stubs(cancelled)}
        </section>
      )}
    </div>
  );
}
