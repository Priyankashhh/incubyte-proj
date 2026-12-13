/** An ISO time as the local "YYYY-MM-DDTHH:mm" a datetime-local input expects. */
export function toLocalInput(iso) {
  const date = new Date(iso);
  return new Date(date - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

const rupees = [0, 2].map(
  (digits) => new Intl.NumberFormat("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits }),
);

/** Indian grouping; paise only when there are any. */
export const money = (amount) => `₹${rupees[Number.isInteger(Number(amount)) ? 0 : 1].format(Number(amount))}`;

const dateTime = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** Shown in the visitor's own time zone. */
export const when = (iso) => dateTime.format(new Date(iso));

export const seats = (count) => (count === 1 ? "1 seat" : `${count} seats`);

export const hasStarted = (iso) => new Date(iso) <= new Date();

export const place = (event) => [event.venue, event.city].filter(Boolean).join(", ");

export const bookingRef = (booking, code) => `TKT-${code}-${String(booking.id).padStart(6, "0")}`;

/** Worked out in cents so the preview has no float drift; the server computes the real total. */
export const totalFor = (price, tickets) => money((Math.round(price * 100) * tickets) / 100);
