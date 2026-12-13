import { useState } from "react";

import EventDetails from "../components/EventDetails.jsx";
import Hero from "../components/Hero.jsx";
import { useLoad } from "../lib/useLoad.js";

export default function Events() {
  const { data: events, reload } = useLoad("/api/events");
  const [selected, setSelected] = useState(null);

  return (
    <>
      <Hero events={events} onOpen={(event, { book } = {}) => setSelected({ event, book })} />
      {selected && (
        <EventDetails
          // The reloaded copy, or the last one seen if the event has left the list.
          event={events?.find((event) => event.id === selected.event.id) ?? selected.event}
          book={selected.book}
          onChanged={reload}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
