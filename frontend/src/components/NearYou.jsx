import { LocateFixed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { useCity } from "../lib/CityContext.jsx";
import { CITY_NAMES, MAX_KM, nearestCity } from "../lib/cities.js";

const POPULAR = ["Mumbai", "Bengaluru", "Delhi", "Pune", "Hyderabad", "Guwahati", "Kolkata", "Chennai"];

export default function NearYou({ eventCities }) {
  const { city, setCity } = useCity();
  const [message, setMessage] = useState("");
  const picker = useRef(null);
  const pickRequest = useLocation().state?.pickCity;

  // The nav's city pill sends the visitor here.
  useEffect(() => {
    if (!pickRequest) return;
    picker.current.focus();
    picker.current.scrollIntoView?.({ block: "center" });
  }, [pickRequest]);

  function fallBack(reason) {
    setMessage(`${reason} Pick your city instead.`);
    picker.current.focus();
  }

  function locate() {
    setMessage("");
    if (!navigator.geolocation) return fallBack("This browser cannot share a location.");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const found = nearestCity(coords.latitude, coords.longitude);
        if (!found) return fallBack(`There is no listed city within ${MAX_KM} km of you.`);
        setCity(found);
      },
      () => fallBack("Your location is not available."),
      { timeout: 10_000 },
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <button type="button" className="btn btn-acid" onClick={locate}>
          <LocateFixed aria-hidden="true" className="size-4" />
          Use My Location
        </button>
        <label className="field-label">
          Your city
          <select ref={picker} className="field w-52" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All cities</option>
            {[...new Set([...CITY_NAMES, ...eventCities])].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <p className="pb-2 text-xs text-cream">Matched on this device. Your location is never sent.</p>
      </div>
      <div role="group" aria-label="Popular cities" className="mt-3 flex gap-2 overflow-x-auto p-1">
        {POPULAR.map((name) => (
          <button
            key={name}
            type="button"
            className="chip"
            aria-pressed={city === name}
            onClick={() => setCity(city === name ? "" : name)}
          >
            {name}
          </button>
        ))}
      </div>
      {message && (
        <p role="status" className="error mt-3">
          {message}
        </p>
      )}
    </>
  );
}
