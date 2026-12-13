import { useRef, useState } from "react";

import { useAuth } from "../auth/AuthContext.jsx";
import CategoryStrip from "../components/CategoryStrip.jsx";
import EventBookingModal from "../components/EventBookingModal.jsx";
import EventGrid from "../components/EventGrid.jsx";
import Faq from "../components/Faq.jsx";
import LoadState from "../components/LoadState.jsx";
import NearYou from "../components/NearYou.jsx";
import SearchSection from "../components/SearchSection.jsx";
import Spotlight from "../components/Spotlight.jsx";
import TvWallHero from "../components/TvWallHero.jsx";
import Waking from "../components/Waking.jsx";
import { isIn } from "../lib/cities.js";
import { useCity } from "../lib/CityContext.jsx";
import { useLoad } from "../lib/useLoad.js";

/** The requests the filters need, or null for the plain list. */
function searchPaths({ q, ...filters }) {
  const params = (extra) => `/api/events/search?${new URLSearchParams({ ...extra, ...filters })}`;
  // The API ANDs name and venue, so "either one" takes two requests whose results are merged.
  if (q) return `${params({ name: q })} ${params({ venue: q })}`;
  return Object.keys(filters).length ? params() : null;
}

export default function Events() {
  const load = useLoad("/api/events");
  const { data: events, reload } = load;
  const { city, setCity } = useCity();
  const { role } = useAuth().session;
  const [filters, setFilters] = useState({});
  const [category, setCategory] = useState("");
  const path = searchPaths(category ? { ...filters, category } : filters);
  const results = useLoad(path);
  const [selected, setSelected] = useState(null);
  const dock = useRef(null);

  const open = (event, { book } = {}) => setSelected({ event, book });
  const found = path ? results.data : events;
  const visible = city ? found?.filter((event) => isIn(event, city)) : found;
  const eventCities = [...new Set(events?.map((event) => event.city).filter(Boolean))];

  function refresh() {
    reload();
    results.reload();
  }

  function search(next) {
    setFilters(next);
    results.reload(); // the same filters again still asks the server
  }

  function clear() {
    setFilters({});
    setCategory("");
    setCity("");
  }

  let empty = "No events match those filters.";
  if (city) empty = `No upcoming events in ${city} yet.`;

  return (
    <>
      <LoadState load={load} />
      <TvWallHero events={events} admin={role === "admin"} onOpen={open} />
      <CategoryStrip selected={category} onSelect={setCategory} />
      <div ref={dock}>
        <NearYou eventCities={eventCities}>
          {(locate, cities) => (
            <SearchSection locate={locate} onSearch={search} onClear={clear}>
              {cities}
            </SearchSection>
          )}
        </NearYou>
      </div>
      <section aria-label="Upcoming events" className="mx-auto max-w-6xl px-4 pt-8 pb-16">
        <h2 className="headline text-2xl sm:text-3xl">Trending and upcoming</h2>
        {path && results.slow && <Waking />}
        {path && results.error && (
          <p role="alert" className="error mt-6">
            {results.error}
          </p>
        )}
        {/* With no events at all, the standby TV above already says so. */}
        {events?.length !== 0 && visible?.length === 0 && (
          <div className="glass mt-6 flex flex-col items-start gap-4 rounded-3xl p-8">
            <p className="text-lg">{empty}</p>
            {(path || city) && (
              <button type="button" className="btn" onClick={() => dock.current.querySelector("form").reset()}>
                Clear filters
              </button>
            )}
          </div>
        )}
        <EventGrid events={visible ?? []} onOpen={open} />
      </section>
      <Spotlight events={events ?? []} onOpen={open} />
      <Faq />
      {selected && (
        <EventBookingModal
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
