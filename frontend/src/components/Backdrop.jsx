const PETALS = [-64, -40, -18, 0, 18, 40, 64];

function Lotus({ className }) {
  return (
    <svg viewBox="0 0 120 90" className={`absolute w-28 ${className}`}>
      {PETALS.map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle} 60 78)`}
          d="M60 78C46 62 46 34 60 12c14 22 14 50 0 66z"
          fill="#a8324f"
          fillOpacity="0.75"
          stroke="#e8b85c"
          strokeWidth="1.2"
        />
      ))}
      <path d="M22 80q38 14 76 0" fill="none" stroke="#e8b85c" strokeWidth="2" />
    </svg>
  );
}

/** One woven border: repeating arches and rosettes between two gold rules. */
function Border({ side }) {
  const id = `border-${side}`;
  return (
    <div className={`absolute inset-y-0 w-14 ${side === "left" ? "left-0" : "right-0"}`}>
      <svg className="size-full opacity-60">
        <defs>
          <pattern id={id} width="56" height="72" patternUnits="userSpaceOnUse">
            <rect width="56" height="72" fill="#3a0712" />
            <g fill="none" stroke="#d9a84e" strokeWidth="1.2">
              <path d="M10 72V40q0-22 18-32 18 10 18 32v32" />
              <path d="M17 72V43q0-15 11-23 11 8 11 23v29" />
              <circle cx="28" cy="46" r="6" />
              <path d="M28 34v6M28 52v6M16 46h6M34 46h6M0 6l6 6-6 6M56 6l-6 6 6 6" />
            </g>
            <circle cx="28" cy="46" r="2" fill="#d9a84e" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
        <path d="M3 0V9999M53 0V9999" stroke="#d9a84e" strokeWidth="2" />
      </svg>
      <Lotus className={`bottom-2 ${side === "left" ? "-left-7" : "-right-7"}`} />
    </div>
  );
}

/** Decoration only. The borders appear where there is a margin to hold them. */
export default function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <div className="velvet absolute inset-0" />
      <div className="hidden xl:block">
        <Border side="left" />
        <Border side="right" />
      </div>
    </div>
  );
}
