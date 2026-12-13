import { CATEGORIES, titled } from "../lib/categories.js";
import EventGrid from "./EventGrid.jsx";
import Waking from "./Waking.jsx";

const inputs = [
  { name: "name", label: "Event name", type: "search" },
  { name: "venue", label: "Venue", type: "search" },
  { name: "date_from", label: "From date", type: "date" },
  { name: "date_to", label: "To date", type: "date" },
  { name: "min_price", label: "Min price", type: "number", min: 0, step: "0.01", inputMode: "decimal" },
  { name: "max_price", label: "Max price", type: "number", min: 0, step: "0.01", inputMode: "decimal" },
];

export default function SearchSection({ cities, events, error, waking, filtered, onSearch, onOpen }) {
  function submit(submitted) {
    submitted.preventDefault();
    const filled = [...new FormData(submitted.target)].filter(([, value]) => value.trim());
    onSearch(new URLSearchParams(filled).toString());
  }

  return (
    <section aria-labelledby="upcoming-title" className="mx-auto max-w-6xl px-4 py-12">
      <h2 id="upcoming-title" className="display text-5xl">
        Upcoming events
      </h2>
      <form
        onSubmit={submit}
        onReset={() => onSearch("")}
        autoComplete="off"
        className="mt-6 grid gap-4 border-y-2 border-ink bg-newsprint p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {inputs.map(({ label, ...props }) => (
          <label key={props.name} className="field-label">
            {label}
            <input className="field" {...props} />
          </label>
        ))}
        <label className="field-label">
          City
          <select className="field bg-paper" name="city">
            <option value="">Any city</option>
            {cities.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </label>
        <label className="field-label">
          Category
          <select className="field bg-paper" name="category">
            <option value="">Any category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {titled(category)}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-3 sm:col-span-2 lg:col-span-4">
          <button className="btn">Search</button>
          <button type="reset" className="btn btn-line">
            Clear filters
          </button>
        </div>
      </form>
      {waking && <Waking />}
      {error && (
        <p role="alert" className="error mt-6">
          {error}
        </p>
      )}
      {events?.length === 0 && (
        <p className="mt-6 border-2 border-dashed border-ink/40 p-6">
          {filtered ? "No events match those filters." : "No upcoming events yet."}
        </p>
      )}
      <EventGrid events={events ?? []} onOpen={onOpen} />
    </section>
  );
}
