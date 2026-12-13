import { LocateFixed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { useCity } from "../lib/CityContext.jsx";
import { isIn, MAX_KM, nearestCity } from "../lib/cities.js";

const POPULAR = ["Mumbai", "Bengaluru", "Delhi", "Pune", "Hyderabad", "Guwahati", "Kolkata", "Chennai"];

export default function NearYou({ eventCities }) {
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

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-acid" onClick={locate}>
          <LocateFixed aria-hidden="true" className="size-4" />
          Use My Location
        </button>
        <p className="text-xs text-cream">Matched on this device. Your location is never sent.</p>
      </div>
      <div ref={pills} role="group" aria-label="Cities" className="mt-3 flex flex-wrap gap-2">
        {["", ...names].map((name) => (
          <button
            key={name || "all"}
            type="button"
            className="chip"
            aria-pressed={city === name}
            onClick={() => setCity(name)}
          >
            {name || "All cities"}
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
