import Artwork from "./Artwork.jsx";
import { isClosed } from "./Availability.jsx";

/** One card per named artist, linked to their soonest show. Nothing at all when none is named. */
export default function Spotlight({ events, onOpen }) {
  const artists = new Map(); // events arrive soonest first, so the first show seen is the next one
  for (const event of events) {
    if (!event.artist_name) continue;
    const seen = artists.get(event.artist_name);
    if (!seen) artists.set(event.artist_name, { show: event, bio: event.artist_bio });
    else seen.bio ??= event.artist_bio;
  }
  if (!artists.size) return null;

  return (
    <section aria-labelledby="artists-title" className="mx-auto max-w-6xl px-4 pb-16">
      <h2 id="artists-title" className="headline text-2xl sm:text-3xl">
        Artists in your district
      </h2>
      <ul className="mt-6 flex snap-x gap-5 overflow-x-auto pb-6">
        {[...artists].map(([name, { show, bio }]) => (
          <li key={name} className="lift w-72 shrink-0 snap-start">
            <article className="paper postage flex h-full flex-col items-center text-center">
              <div className="flex h-full w-full flex-col items-center gap-3 border-2 border-ink p-4">
                <Artwork event={show} className="size-32 rounded-full border-4 border-ink" />
                <h3 className="poster text-3xl break-words">{name}</h3>
                {bio && <p className="line-clamp-4 text-sm break-words">{bio}</p>}
                <p className="tag mt-auto max-w-full break-words">{show.name}</p>
                <div className="flex w-full gap-2">
                  <button
                    type="button"
                    className="btn btn-acid flex-1 border-ink"
                    aria-label={`Book ${name}`}
                    disabled={isClosed(show)}
                    onClick={() => onOpen(show, { book: true })}
                  >
                    Book
                  </button>
                  <button
                    type="button"
                    className="btn flex-1 border-ink bg-ink hover:text-acid"
                    aria-label={`See more about ${name}`}
                    onClick={() => onOpen(show)}
                  >
                    See More
                  </button>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
