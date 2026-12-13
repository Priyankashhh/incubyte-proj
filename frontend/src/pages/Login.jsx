import { Eye, EyeOff, Shield } from "lucide-react";
import { useState } from "react";
import { Navigate } from "react-router-dom";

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
  const [reveal, setReveal] = useState(false);
  const [forgot, setForgot] = useState(false);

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
          <input className="field" type="email" name="email" placeholder="alice@example.com" autoComplete="email" spellCheck="false" required />
        </label>
        <div>
          <label htmlFor="password" className="field-label">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              className="field pr-12"
              type={reveal ? "text" : "password"}
              name="password"
              placeholder={register ? "At least 8 characters" : "Your password"}
              autoComplete={register ? "new-password" : "current-password"}
              minLength={register ? 8 : undefined}
              required
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-xl text-cream"
              aria-label={reveal ? "Hide password" : "Show password"}
              onClick={() => setReveal(!reveal)}
            >
              {reveal ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
            </button>
          </div>
          {!register && (
            <>
              <button
                type="button"
                className="mt-1 min-h-9 text-sm text-cream underline"
                aria-expanded={forgot}
                onClick={() => setForgot(!forgot)}
              >
                Forgot password?
              </button>
              {forgot && (
                <p role="status" className="text-sm text-amber-200">
                  Password reset is not available yet. Ask whoever runs this box office to help.
                </p>
              )}
            </>
          )}
        </div>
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
      {!register && (
        <p className="mt-4 text-center">
          <button type="button" className="min-h-9 text-sm text-cream underline" onClick={() => switchMode(!admin)}>
            {!admin && <Shield aria-hidden="true" className="mr-1 inline size-4" />}
            {admin ? "Back to standard sign in" : "Admin Login"}
          </button>
        </p>
      )}
    </AuthSlip>
  );
}
