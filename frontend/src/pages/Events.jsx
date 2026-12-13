import { useState } from "react";

import EventDetails from "../components/EventDetails.jsx";
import Hero from "../components/Hero.jsx";
import { useLoad } from "../lib/useLoad.js";

export default function Events() {
  const { data: events } = useLoad("/api/events");
  const [selected, setSelected] = useState(null);

  return (
    <>
      <Hero events={events} onOpen={(event) => setSelected({ event })} />
      {selected && <EventDetails event={selected.event} onClose={() => setSelected(null)} />}
    </>
  );
}
