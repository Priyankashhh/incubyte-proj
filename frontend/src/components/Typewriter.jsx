import { MotionGlobalConfig, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/** Reveals `text` letter by letter. Screen readers get the whole line from the parent's label. */
export default function Typewriter({ text }) {
  const instant = useReducedMotion() || MotionGlobalConfig.skipAnimations;
  const [count, setCount] = useState(instant ? text.length : 0);

  useEffect(() => {
    if (count >= text.length) return;
    const timer = setTimeout(() => setCount(count + 1), 65);
    return () => clearTimeout(timer);
  }, [count, text]);

  return (
    <span aria-hidden="true">
      <span data-typed>{text.slice(0, count)}</span>
      <span className="caret text-acid">|</span>
      {/* Holds the space, so the card does not jump while typing. */}
      <span className="invisible">{text.slice(count)}</span>
    </span>
  );
}
