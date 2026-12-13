import TicketCard from "./TicketCard.jsx";

export default function Hero({ events, onOpen }) {
  return (
    <section aria-label="Next up" className="on-red min-h-[calc(100svh-4rem)] bg-crimson px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="display text-7xl text-paper sm:text-9xl">You are invited</h1>
        <p className="mt-3 max-w-prose text-lg text-paper">
          Live nights, big rooms, limited seats. Here is what opens next.
        </p>
        {events?.length === 0 && (
          <p className="mt-10 border-2 border-dashed border-paper p-6 text-lg text-paper">
            No upcoming events yet. New shows are announced here first.
          </p>
        )}
        <ul className="mt-10 grid gap-6 lg:grid-cols-2">
          {events?.slice(0, 4).map((event) => (
            <li key={event.id}>
              <TicketCard event={event} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
