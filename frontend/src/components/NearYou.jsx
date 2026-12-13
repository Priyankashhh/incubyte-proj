import { LocateFixed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { useCity } from "../lib/CityContext.jsx";
import { isIn, MAX_KM, nearestCity } from "../lib/cities.js";

const POPULAR = ["Mumbai", "Bengaluru", "Delhi", "Pune", "Hyderabad", "Guwahati", "Kolkata", "Chennai"];

/** Hands `children` the locate button and the city pills, which share this state. */
export default function NearYou({ eventCities, children }) {
  const { city, setCity } = useCity();
  const [message, setMessage] = useState("");
  const pills = useRef(null);
  const pickRequest = useLocation().state?.pickCity;

  const focusPills = () => pills.current.querySelector("[aria-pressed=true]").focus();
  // Popular cities, then any other city that has events, then the detected one.
  const names = [...POPULAR];
  for (const name of [...eventCities, city]) {
    if (name && !names.some((known) => isIn({ city: name }, known))) names.push(name);
  }

  // The nav's city pill sends the visitor here.
  useEffect(() => {
    if (!pickRequest) return;
    focusPills();
    pills.current.scrollIntoView?.({ block: "center" });
  }, [pickRequest]);

  function fallBack(reason) {
    setMessage(`${reason} Pick your city instead.`);
    focusPills();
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

  return children(
    <button type="button" className="btn amber" onClick={locate}>
      <LocateFixed aria-hidden="true" className="size-4" />
      Use My Location
    </button>,
    <>
      <div ref={pills} role="group" aria-label="Cities" className="flex flex-wrap gap-2">
        {["", ...names].map((name) => (
          <button
            key={name || "all"}
            type="button"
            className="chip amber"
            aria-pressed={city === name}
            onClick={() => setCity(name)}
          >
            {name || "All cities"}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-cream">Location is matched on this device and never sent.</p>
      {message && (
        <p role="status" className="error mt-3">
          {message}
        </p>
      )}
    </>,
  );
}
