import { useState } from "react";

import EventDetails from "../components/EventDetails.jsx";
import Hero from "../components/Hero.jsx";
import LoadState from "../components/LoadState.jsx";
import NearYou from "../components/NearYou.jsx";
import SearchSection from "../components/SearchSection.jsx";
import Spotlight from "../components/Spotlight.jsx";
import { useLoad } from "../lib/useLoad.js";

export default function Events() {
  const load = useLoad("/api/events");
  const { data: events, reload } = load;
  const [query, setQuery] = useState("");
  const results = useLoad(query ? `/api/events/search?${query}` : null);
  const [selected, setSelected] = useState(null);

  const open = (event, { book } = {}) => setSelected({ event, book });
  const cities = [...new Set(events?.map((event) => event.city).filter(Boolean))].sort();

  function search(next) {
    setQuery(next);
    results.reload(); // the same filters again still asks the server
  }

  function refresh() {
    reload();
    results.reload();
  }

  return (
    <>
      <LoadState load={load} />
      <Hero events={events} onOpen={open} />
      <NearYou events={events ?? []} onOpen={open} />
      <SearchSection
        cities={cities}
        events={query ? results.data : events}
        error={query ? results.error : undefined}
        waking={query ? results.slow : false}
        filtered={Boolean(query)}
        onSearch={search}
        onOpen={open}
      />
      <Spotlight events={events ?? []} />
      {selected && (
        <EventDetails
          // The reloaded copy, or the last one seen if the event has left the list.
          event={events?.find((event) => event.id === selected.event.id) ?? selected.event}
          book={selected.book}
          onChanged={refresh}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
