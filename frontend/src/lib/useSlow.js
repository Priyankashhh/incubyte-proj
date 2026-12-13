import { useEffect, useState } from "react";

/** True once `pending` has lasted 1.5 s: a sleeping free-tier server takes that long and more. */
export function useSlow(pending) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!pending) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 1500);
    return () => clearTimeout(timer);
  }, [pending]);
  return pending && slow;
}
