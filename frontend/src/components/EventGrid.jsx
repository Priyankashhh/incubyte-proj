import PosterCard from "./PosterCard.jsx";

export default function EventGrid({ events, onOpen }) {
  return (
    <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event, index) => (
        <li key={event.id}>
          <PosterCard event={event} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}
