import { useCallback, useEffect, useState } from "react";

import { api } from "../api/client.js";

/** GETs `path`, or nothing when it is null. A reload keeps the old data on screen until the new data arrives. */
export function useLoad(path) {
  const [state, setState] = useState({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let stale = false; // a slower, older request must not overwrite a newer one
    api(path).then(
      (data) => !stale && setState({ path, data }),
      (error) => !stale && setState({ path, error: error.message }),
    );
    return () => {
      stale = true;
    };
  }, [path, version]);

  const current = state.path === path ? state : {};
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data: current.data, error: current.error, reload };
}
