import { createContext, useContext, useState } from "react";

import { api } from "../api/client.js";

const AuthContext = createContext(null);
const stored = () => JSON.parse(localStorage.getItem("session"));

export function AuthProvider({ children }) {
  const [session, setSession] = useState(stored);

  async function login(email, password) {
    const data = await api("/api/auth/login", { method: "POST", body: { email, password } });
    const next = { token: data.access_token, role: data.role };
    localStorage.setItem("session", JSON.stringify(next));
    setSession(next);
  }

  return <AuthContext.Provider value={{ session, login }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
