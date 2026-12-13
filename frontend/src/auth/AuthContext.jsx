import { createContext, useContext, useEffect, useState } from "react";

import { api, setUnauthorizedHandler } from "../api/client.js";

const AuthContext = createContext(null);
const stored = () => JSON.parse(localStorage.getItem("session"));

export function AuthProvider({ children }) {
  const [session, setSession] = useState(stored);

  async function login(email, password, { adminOnly = false } = {}) {
    const data = await api("/api/auth/login", { method: "POST", body: { email, password } });
    // Refused before it is stored, so a normal account leaves no token behind.
    if (adminOnly && data.role !== "admin") throw new Error("This account does not have admin access.");
    const next = { token: data.access_token, role: data.role, email };
    localStorage.setItem("session", JSON.stringify(next));
    setSession(next);
  }

  function logout() {
    localStorage.removeItem("session");
    setSession(null);
  }

  useEffect(() => setUnauthorizedHandler(logout), []);

  return <AuthContext.Provider value={{ session, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
