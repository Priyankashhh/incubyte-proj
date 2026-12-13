import { LogOut, MapPin } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext.jsx";
import { useCity } from "../lib/CityContext.jsx";

const link = ({ isActive }) =>
  `rounded-full px-3 py-2 text-sm font-bold ${isActive ? "bg-white text-ink" : "text-cream hover:bg-white/10"}`;

export default function Masthead() {
  const { session, logout } = useAuth();
  const { city } = useCity();
  const navigate = useNavigate();

  return (
    <header className="sticky top-2 z-20 px-3">
      <a href="#content" className="sr-only focus:not-sr-only focus:block focus:bg-acid focus:p-2 focus:text-ink">
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 rounded-3xl border border-white/15 bg-night/[0.92] px-3 py-2 backdrop-blur-xl sm:gap-2 md:rounded-full"
      >
        <Link to="/" className="poster mr-2 px-2 text-2xl text-acid" translate="no">
          Admit One
        </Link>
        <button
          type="button"
          className="chip mr-auto"
          onClick={() => navigate("/", { state: { pickCity: Date.now() } })}
        >
          <MapPin aria-hidden="true" className="size-4 text-acid" />
          <span className="sr-only">City: </span>
          <span>{city || "All cities"}</span>
        </button>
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
        <button type="button" onClick={logout} className="chip">
          <LogOut aria-hidden="true" className="size-4" />
          Log out
        </button>
      </nav>
    </header>
  );
}
