import { Link, NavLink } from "react-router-dom";

import { useAuth } from "../auth/AuthContext.jsx";

const link = ({ isActive }) =>
  `py-2 text-sm font-medium sm:text-base underline-offset-8 hover:underline ${isActive ? "underline decoration-crimson decoration-4" : ""}`;

export default function Masthead() {
  const { session, logout } = useAuth();
  return (
    <header className="border-b-4 border-ink bg-paper">
      <a href="#content" className="sr-only focus:not-sr-only focus:block focus:bg-ink focus:p-2 focus:text-paper">
        Skip to content
      </a>
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-6 px-4 py-2">
        <Link to="/" className="display mr-auto text-2xl text-crimson sm:text-3xl" translate="no">
          Admit One
        </Link>
        <NavLink to="/" end className={link}>
          Events
        </NavLink>
        <NavLink to="/bookings" className={link}>
          My bookings
        </NavLink>
        {session.role === "admin" && (
          <NavLink to="/admin" className={link}>
            Admin
          </NavLink>
        )}
        <button type="button" onClick={logout} className="py-2 text-sm font-medium sm:text-base underline-offset-8 hover:underline">
          Log out
        </button>
      </nav>
    </header>
  );
}
