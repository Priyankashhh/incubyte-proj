import TicketCard from "./TicketCard.jsx";

export default function EventGrid({ events, onOpen }) {
  return (
    <ul className="mt-6 grid gap-6 lg:grid-cols-2">
      {events.map((event) => (
        <li key={event.id}>
          <TicketCard event={event} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}
