import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

const FILTERS = [
  { name: "date_from", label: "Date From", type: "date" },
  { name: "date_to", label: "Date To", type: "date" },
  { name: "min_price", label: "Min Price", type: "number", min: 0, step: "0.01", inputMode: "decimal" },
  { name: "max_price", label: "Max Price", type: "number", min: 0, step: "0.01", inputMode: "decimal" },
];

/** The glass dock: where you are (`children`), then what you are looking for. */
export default function SearchSection({ children, onSearch, onClear }) {
  const [open, setOpen] = useState(false);

  function submit(submitted) {
    submitted.preventDefault();
    const filled = [...new FormData(submitted.target)].filter(([, value]) => value.trim());
    onSearch(Object.fromEntries(filled));
  }

  return (
    <section aria-label="Find events" className="mx-auto max-w-6xl px-4 pt-10">
      <div className="glass rounded-3xl p-4 sm:p-6">
        {children}
        <form onSubmit={submit} onReset={onClear} autoComplete="off" className="mt-4 border-t border-white/15 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="relative min-w-52 flex-1">
              <span className="sr-only">Search events</span>
              <Search aria-hidden="true" className="absolute top-4 left-4 size-5 text-cream" />
              <input className="field mt-0 rounded-full py-3 pl-12" type="search" name="q" placeholder="Search events, venues..." />
            </label>
            <button className="btn btn-acid">Search</button>
            <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>
              <SlidersHorizontal aria-hidden="true" className="size-4" />
              Filters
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
      </div>
    </section>
  );
}
