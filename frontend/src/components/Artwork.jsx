import { getEventArtwork } from "../lib/artwork.js";

/** The event's photo over its gradient; the gradient stays if the photo cannot load. */
export default function Artwork({ event, className = "", children }) {
  const art = getEventArtwork(event);
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ backgroundImage: art.fallback }}>
      <img
        src={art.src}
        alt=""
        width="800"
        height="500"
        loading="lazy"
        className="absolute inset-0 size-full object-cover"
        onError={(failed) => (failed.target.style.visibility = "hidden")}
      />
      <div className="absolute inset-0 bg-linear-to-t from-night via-night/25 to-transparent" />
      {children}
    </div>
  );
}
