import { Drama, LayoutGrid, Music, Presentation, Sparkles, Trophy } from "lucide-react";

import { titled } from "../lib/categories.js";

const TILES = [
  ["", "All", LayoutGrid],
  ["concert", titled("concert"), Music],
  ["conference", titled("conference"), Presentation],
  ["sports", titled("sports"), Trophy],
  ["theatre", titled("theatre"), Drama],
  ["other", titled("other"), Sparkles],
];

export default function CategoryStrip({ selected, onSelect }) {
  return (
    <section aria-label="Explore by category" className="mx-auto max-w-6xl px-4 pt-10">
      <h2 className="headline text-2xl">Explore by category</h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
        {TILES.map(([value, label, Icon]) => (
          <li key={label}>
            <button
              type="button"
              aria-pressed={value === selected}
              onClick={() => onSelect(value)}
              className="chip h-24 w-full flex-col justify-center rounded-3xl"
            >
              <Icon aria-hidden="true" className="size-7" />
              {label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
