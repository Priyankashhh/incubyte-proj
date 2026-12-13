import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

const FILTERS = [
  { name: "date_from", label: "Date From", type: "date" },
  { name: "date_to", label: "Date To", type: "date" },
  { name: "min_price", label: "Min Price", placeholder: "₹ 0", type: "number", min: 0, step: "0.01", inputMode: "decimal" },
  { name: "max_price", label: "Max Price", placeholder: "₹ 5,000", type: "number", min: 0, step: "0.01", inputMode: "decimal" },
];

/** The glass dock: what you are looking for, then the city pills (`children`). */
export default function SearchSection({ children, locate, onSearch, onClear }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  function submit(submitted) {
    submitted.preventDefault();
    const filled = [...new FormData(submitted.target)].filter(([, value]) => value.trim());
    setActive(filled.filter(([name]) => name !== "q").length);
    onSearch(Object.fromEntries(filled));
  }

  return (
    <section aria-label="Find events" className="mx-auto max-w-6xl px-4 pt-10">
      <div className="glass rounded-3xl p-4 sm:p-6">
        <form
          onSubmit={submit}
          onReset={() => {
            setActive(0);
            onClear();
          }}
          autoComplete="off"
        >
          <div className="flex flex-wrap items-center gap-3">
            <label className="relative min-w-52 flex-1">
              <span className="sr-only">Search events</span>
              <Search aria-hidden="true" className="absolute top-4 left-4 size-5 text-cream" />
              <input className="field mt-0 rounded-full py-3 pl-12" type="search" name="q" placeholder="Search events, venues..." />
            </label>
            {locate}
            <button className="btn">Search</button>
            <button
              type="button"
              className="btn"
              aria-label={active ? `Filters ${active} active` : "Filters"}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <SlidersHorizontal aria-hidden="true" className="size-4" />
              Filters
              {active > 0 && <span className="amber rounded-full border px-2 text-xs">{active}</span>}
            </button>
            <button type="reset" className="btn">
              Clear filters
            </button>
          </div>
          {/* Hidden, not removed: collapsing must not lose what was typed. */}
          <div hidden={!open} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FILTERS.map(({ label, ...props }) => (
              <label key={props.name} className="field-label">
                {label}
                <input className="field" {...props} />
              </label>
            ))}
          </div>
        </form>
        <div className="mt-3">{children}</div>
      </div>
    </section>
  );
}
