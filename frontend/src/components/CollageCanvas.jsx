import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

import { photo } from "../lib/artwork.js";

const POSTERS = [
  { id: "1470229722913-7c0e2dbbafd3", flyer: "Late night jam", at: "left-[5%] top-10 w-[49%] -rotate-6", depth: 18 },
  { id: "1493225457124-a3eb161ffa5f", flyer: "Live in town", at: "right-[5%] top-5 w-[42%] rotate-3", depth: -14 },
  { id: "1501386761578-eac5c94b800a", flyer: "Desi bass", at: "left-[18%] bottom-6 w-[55%] rotate-2", depth: 26 },
];

/** A poster layer that floats on its own and leans away from the mouse. */
function Layer({ depth, delay = 0, mouseX, mouseY, className, children }) {
  const x = useTransform(mouseX, (value) => value * depth);
  const y = useTransform(mouseY, (value) => value * depth);
  return (
    <motion.div className={`absolute ${className}`} style={{ x, y }}>
      <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 6, delay, repeat: Infinity, ease: "easeInOut" }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Decoration only: hidden from screen readers. */
export default function CollageCanvas() {
  const mouseX = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const mouseY = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const layer = { mouseX, mouseY };

  function lean(move) {
    if (move.pointerType !== "mouse") return;
    const box = move.currentTarget.getBoundingClientRect();
    mouseX.set((move.clientX - box.left) / box.width - 0.5);
    mouseY.set((move.clientY - box.top) / box.height - 0.5);
  }

  return (
    <div
      aria-hidden="true"
      onPointerMove={lean}
      className="relative mx-auto h-72 w-full max-w-xl overflow-hidden sm:h-96 lg:h-[36rem]"
    >
      <div className="torn-paper absolute inset-0" />
      {POSTERS.map((poster, index) => (
        <Layer key={poster.id} depth={poster.depth} delay={index} className={poster.at} {...layer}>
          <figure className="relative overflow-hidden rounded-3xl border border-white/15 bg-glow shadow-2xl">
            <img src={photo(poster.id, 600)} alt="" width="600" height="450" className="aspect-[4/3] w-full object-cover" />
            <figcaption className="poster absolute inset-x-0 bottom-0 bg-linear-to-t from-night to-transparent px-4 pt-10 pb-3 text-2xl text-cream sm:text-4xl">
              {poster.flyer}
            </figcaption>
          </figure>
        </Layer>
      ))}

      {/* Torn ticket stub. */}
      <Layer depth={-30} delay={1.5} className="bottom-10 right-[6%] w-32 rotate-12 sm:w-40" {...layer}>
        <svg viewBox="0 0 160 76" className="lift w-full">
          <path
            fill="#f4efe6"
            d="M0 0h112l-5 7 8 8-7 9 8 9-8 9 8 9-8 9 6 8-3 8H0V46a10 10 0 0 0 0-20z M122 2h38v72h-40l4-9-7-9 8-9-8-9 8-9-8-9 7-9z"
          />
          <g fill="#121110" fontFamily="Space Mono, monospace" fontWeight="700">
            <text x="20" y="30" fontSize="15">
              ADMIT ONE
            </text>
            <text x="20" y="52" fontSize="10">
              ROW G SEAT 14
            </text>
          </g>
          <path stroke="#121110" strokeWidth="2" d="M132 16v44M137 16v44M145 16v44M148 16v44M153 16v44" />
        </svg>
      </Layer>

      {/* "LIVE PASS" inside a transform box with square handles. */}
      <Layer depth={36} delay={0.6} className="top-[42%] left-[40%]" {...layer}>
        <div className="relative border border-acid px-3 py-1.5">
          <span className="font-mono text-base font-bold tracking-widest text-acid sm:text-xl">LIVE PASS</span>
          {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-right-1 -bottom-1"].map((corner) => (
            <span key={corner} className={`absolute size-2 border border-acid bg-night ${corner}`} />
          ))}
        </div>
        {/* Pixel arrow cursor. */}
        <svg viewBox="0 0 8 12" shapeRendering="crispEdges" className="ml-auto w-6 translate-x-4">
          <path fill="#fff" stroke="#121110" strokeWidth=".4" d="M0 0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H5v1h1v2H5v1H4v-2H3V9H2v1H0z" />
        </svg>
      </Layer>
    </div>
  );
}
