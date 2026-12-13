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
    <section aria-label="Explore by category" className="mx-auto max-w-6xl px-4 pt-8">
      <h2 className="headline text-2xl">Explore by category</h2>
      <ul className="mt-3 flex gap-2 overflow-x-auto p-1 md:grid md:grid-cols-6">
        {TILES.map(([value, label, Icon]) => (
          <li key={label} className="shrink-0">
            <button
              type="button"
              aria-pressed={value === selected}
              onClick={() => onSelect(value)}
              className="chip chip-primary w-full justify-center"
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
