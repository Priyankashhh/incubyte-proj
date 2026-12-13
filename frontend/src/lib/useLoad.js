import { useCallback, useEffect, useState } from "react";

import { api } from "../api/client.js";
import { useSlow } from "./useSlow.js";

/** GETs `path`, or nothing when it is null. A reload keeps the old data until the new arrives. */
export function useLoad(path) {
  const [state, setState] = useState({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let stale = false; // a slower, older request must not overwrite a newer one
    api(path).then(
      (data) => !stale && setState({ path, version, data }),
      (error) => !stale && setState({ path, version, error: error.message }),
    );
    return () => {
      stale = true;
    };
  }, [path, version]);

  const current = state.path === path ? state : {};
  const loading = Boolean(path) && !(state.path === path && state.version === version);
  const slow = useSlow(loading && !current.data);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data: current.data, error: loading ? undefined : current.error, slow, reload };
}
