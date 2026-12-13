export const money = (amount) => Number(amount).toFixed(2);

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

export const hasStarted = (iso) => new Date(iso) <= new Date();

export const place = (event) => [event.venue, event.city].filter(Boolean).join(", ");
