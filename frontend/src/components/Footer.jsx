import { Link } from "react-router-dom";

import { useAuth } from "../auth/AuthContext.jsx";

export default function Footer() {
  const admin = useAuth().session.role === "admin";
  const link = "rounded px-1 py-2 font-bold hover:text-amber-200";
  return (
    <footer className="mx-auto max-w-6xl border-t border-amber-200/15 px-4 py-6 text-sm text-cream">
      <nav aria-label="Footer" className="flex flex-wrap gap-5">
        <Link to="/" className={link}>
          Events
        </Link>
        <Link to="/bookings" className={link}>
          My bookings
        </Link>
        {admin && (
          <Link to="/admin" className={link}>
            Admin
          </Link>
        )}
      </nav>
      <p className="mt-2 text-xs">Cancel free until an event starts. You pay the price shown when you book.</p>
    </footer>
  );
}
