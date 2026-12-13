import { Shield } from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext.jsx";
import { api } from "../api/client.js";
import AuthSlip from "../components/AuthSlip.jsx";
import Waking from "../components/Waking.jsx";
import { useSlow } from "../lib/useSlow.js";

/** One card for both forms; `register` adds the name field and creates the account first. */
export default function Login({ register = false }) {
  const action = register ? "Create Pass" : "Let's Go";
  const { session, login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const slow = useSlow(busy);
  const [admin, setAdmin] = useState(false);
  const navigate = useNavigate();

  if (session) return <Navigate to={admin ? "/admin" : "/"} replace />;

  function switchMode(toAdmin) {
    setAdmin(toAdmin);
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    setBusy(true);
    setError("");
    try {
      if (register) {
        await api("/api/auth/register", { method: "POST", body: Object.fromEntries(form) });
      }
      await login(form.get("email"), form.get("password"), { adminOnly: admin });
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return (
    <AuthSlip current={register ? "/register" : "/login"}>
      <form onSubmit={submit} className="mt-5 space-y-4">
        {admin && (
          <h2 className="flex items-center gap-2 font-bold text-acid">
            <Shield aria-hidden="true" className="size-5" />
            Admin Box-Office Sign In
          </h2>
        )}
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
        <button className="btn btn-acid w-full text-base" disabled={busy}>
          {busy ? "Please wait…" : action}
        </button>
      </form>
      {!register &&
        (admin ? (
          <button type="button" className="mt-4 text-sm font-bold underline" onClick={() => switchMode(false)}>
            Back to standard sign in
          </button>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button type="button" className="btn" onClick={() => switchMode(true)}>
              <Shield aria-hidden="true" className="size-4" />
              Admin Login
            </button>
            <button type="button" className="btn" onClick={() => navigate("/register")}>
              Register
            </button>
          </div>
        ))}
    </AuthSlip>
  );
}
