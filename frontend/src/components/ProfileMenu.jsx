import { LogOut, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../auth/AuthContext.jsx";

export default function ProfileMenu() {
  const { session, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const admin = session.role === "admin";
  const role = admin ? "Admin" : "User";
  const who = session.email ?? "Signed in";

  useEffect(() => {
    if (!open) return;
    const outside = (event) => !box.current.contains(event.target) && setOpen(false);
    const escape = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const item = "block rounded-xl px-3 py-2 text-sm font-bold hover:bg-white/10";

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        className="chip"
        aria-label={`Profile: ${who}, ${role}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <User aria-hidden="true" className="size-4" />
        <span className="hidden max-w-36 truncate lg:inline">{who}</span>
        <span className="amber rounded-full border px-2 text-xs">{role}</span>
      </button>
      {open && (
        <div
          role="group"
          aria-label="Account menu"
          className="absolute top-full right-0 z-10 mt-2 w-60 rounded-2xl border border-amber-200/20 bg-[#1c1214] p-3 shadow-2xl shadow-black/60"
        >
          <p className="px-3 text-sm font-semibold break-all">{who}</p>
          <p className="px-3 pt-1 pb-2">
            <span className="amber rounded-full border px-2 py-0.5 text-xs font-bold">{role}</span>
          </p>
          <Link to="/bookings" className={item} onClick={() => setOpen(false)}>
            My bookings
          </Link>
          {admin && (
            <Link to="/admin" className={item} onClick={() => setOpen(false)}>
              Admin
            </Link>
          )}
          <button type="button" className={`${item} flex w-full items-center gap-2`} onClick={logout}>
            <LogOut aria-hidden="true" className="size-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
