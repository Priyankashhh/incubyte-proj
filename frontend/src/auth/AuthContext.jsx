import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);
const stored = () => JSON.parse(localStorage.getItem("session"));

export function AuthProvider({ children }) {
  const [session] = useState(stored);
  return <AuthContext.Provider value={{ session }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
