/** Postage-stamp cards, one per artist; nothing at all when no event names one. */
export default function Spotlight({ events }) {
  const artists = new Map();
  for (const event of events) {
    const { artist_name: name, artist_bio: bio } = event;
    if (!name && !bio) continue;
    const key = name ?? event.id;
    artists.set(key, { key, name: name ?? event.name, bio: bio ?? artists.get(key)?.bio, show: event.name });
  }
  if (!artists.size) return null;

  return (
    <section aria-labelledby="spotlight-title" className="on-red bg-oxblood px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <h2 id="spotlight-title" className="display text-5xl text-paper">
          Artist spotlight
        </h2>
        <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[...artists.values()].map((artist) => (
            <li key={artist.key} className="lift">
              <article className="postage h-full bg-paper">
                <div className="flex h-full flex-col border-2 border-oxblood">
                  <h3 className="display bg-oxblood px-4 py-6 text-4xl break-words text-paper">{artist.name}</h3>
                  {artist.bio && <p className="flex-1 px-4 py-4 break-words">{artist.bio}</p>}
                  <p className="border-t-2 border-dashed border-oxblood px-4 py-3 font-mono text-sm break-words">
                    {artist.show}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
