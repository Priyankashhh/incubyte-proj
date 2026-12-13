import { createContext, useContext, useState } from "react";

const CityContext = createContext(null);

/** The chosen city, shared by the nav pill and the picker. Never leaves the browser. */
export function CityProvider({ children }) {
  const [city, setCity] = useState("");
  return <CityContext.Provider value={{ city, setCity }}>{children}</CityContext.Provider>;
}

export const useCity = () => useContext(CityContext);
