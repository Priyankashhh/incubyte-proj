import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";

import { api } from "../api/client.js";
import { bookingRef, hasStarted, money, when } from "../lib/format.js";
import Stamp from "./Stamp.jsx";

export default function BookingStub({ booking, onChanged, onError }) {
  const [busy, setBusy] = useState(false);
  const { event } = booking;
  const ref = bookingRef(booking, event.code);
  const cancelled = booking.status === "cancelled";

  async function cancel() {
    if (!window.confirm(`Cancel ${ref} for ${event.name}? The seats go back on sale.`)) return;
    setBusy(true);
    onError("");
    try {
      await api(`/api/bookings/${booking.id}/cancel`, { method: "POST" });
    } catch (failure) {
      onError(failure.message);
      setBusy(false);
    }
    onChanged();
  }

  return (
    <article className={`lift ${cancelled ? "opacity-75 grayscale-[60%]" : ""}`}>
      <div className="paper ticket flex flex-col bg-paper sm:flex-row">
        <div className="min-w-0 flex-1 py-5 pr-4 pl-6">
          <h3 className="display text-3xl break-words">{event.name}</h3>
          <p className="mt-2 break-words">{event.venue}</p>
          <p className="font-mono text-sm">{when(event.starts_at)}</p>
          <p className="mt-3 flex flex-wrap items-center gap-3 font-mono">
            <span className="tag">{booking.tickets === 1 ? "1 seat" : `${booking.tickets} seats`}</span>
            <span className="font-bold tabular-nums">
              <span className="sr-only">Total paid </span>
              <span>{money(booking.total_price)}</span>
            </span>
          </p>
          <p className="mt-2 font-mono text-sm font-bold break-all" translate="no">
            {ref}
          </p>
        </div>
        <div className="tear flex flex-col items-center justify-center gap-3 px-6 py-5 sm:w-48">
          {cancelled ? (
            <Stamp>Cancelled</Stamp>
          ) : (
            <QRCodeSVG value={ref} title={`QR code for ${ref}`} size={116} bgColor="transparent" fgColor="#121110" />
          )}
          {!cancelled && !hasStarted(event.starts_at) && (
            <button
              type="button"
              className="btn btn-line text-base"
              aria-label={`Cancel booking ${ref}`}
              disabled={busy}
              onClick={cancel}
            >
              {busy ? "Cancelling…" : "Cancel"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
