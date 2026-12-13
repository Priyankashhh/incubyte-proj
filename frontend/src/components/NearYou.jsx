import { useRef, useState } from "react";

import { CITY_NAMES, isIn, MAX_KM, nearestCity } from "../lib/cities.js";
import EventGrid from "./EventGrid.jsx";

export default function NearYou({ events, onOpen }) {
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const picker = useRef(null);
  const nearby = city ? events.filter((event) => isIn(event, city)) : [];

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
    <section aria-labelledby="near-title" className="mx-auto max-w-6xl px-4 py-12">
      <h2 id="near-title" className="display text-5xl">
        Near you
      </h2>
      <p className="mt-2 max-w-prose text-sm">Your location is matched to a city on this device and never sent.</p>
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <button type="button" className="btn" onClick={locate}>
          Use my location
        </button>
        <label className="field-label">
          Your city
          <select ref={picker} className="field w-56 bg-paper" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">Choose a city</option>
            {CITY_NAMES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      {message && (
        <p role="status" className="error mt-4">
          {message}
        </p>
      )}
      {city && nearby.length === 0 && (
        <p className="mt-6 border-2 border-dashed border-ink/40 p-6">No upcoming events in {city} yet.</p>
      )}
      <EventGrid events={nearby} onOpen={onOpen} />
    </section>
  );
}
