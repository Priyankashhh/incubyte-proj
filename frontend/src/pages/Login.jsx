import { useState } from "react";
import { Link, Navigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext.jsx";
import { api } from "../api/client.js";
import AuthSlip from "../components/AuthSlip.jsx";
import Waking from "../components/Waking.jsx";
import { useSlow } from "../lib/useSlow.js";

/** One slip for both forms; `register` adds the name field and creates the account first. */
export default function Login({ register = false }) {
  const action = register ? "Create account" : "Log in";
  const { session, login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const slow = useSlow(busy);

  if (session) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    setBusy(true);
    setError("");
    try {
      if (register) {
        await api("/api/auth/register", { method: "POST", body: Object.fromEntries(form) });
      }
      await login(form.get("email"), form.get("password"));
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return (
    <AuthSlip title={action}>
      <form onSubmit={submit} className="space-y-4">
        {register && (
          <label className="field-label">
            Name
            <input className="field" name="name" autoComplete="name" maxLength={100} required />
          </label>
        )}
        <label className="field-label">
          Email
          <input className="field" type="email" name="email" autoComplete="email" spellCheck="false" required />
        </label>
        <label className="field-label">
          Password
          <input
            className="field"
            type="password"
            name="password"
            autoComplete={register ? "new-password" : "current-password"}
            minLength={register ? 8 : undefined}
            required
          />
        </label>
        {slow && <Waking />}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="btn btn-red w-full" disabled={busy}>
          {busy ? "Please wait…" : action}
        </button>
      </form>
      <p className="mt-5 text-center text-sm">
        {register ? "Already have an account? " : "New here? "}
        <Link className="font-bold underline" to={register ? "/login" : "/register"}>
          {register ? "Log in" : "Create an account"}
        </Link>
      </p>
    </AuthSlip>
  );
}
