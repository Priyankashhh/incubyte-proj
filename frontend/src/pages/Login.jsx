import { useState } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext.jsx";
import AuthSlip from "../components/AuthSlip.jsx";

export default function Login() {
  const { session, login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    setBusy(true);
    setError("");
    try {
      await login(form.get("email"), form.get("password"));
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return (
    <AuthSlip title="Log in">
      <form onSubmit={submit} className="space-y-4">
        <label className="field-label">
          Email
          <input className="field" type="email" name="email" autoComplete="email" spellCheck="false" required />
        </label>
        <label className="field-label">
          Password
          <input className="field" type="password" name="password" autoComplete="current-password" required />
        </label>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="btn btn-red w-full" disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthSlip>
  );
}
