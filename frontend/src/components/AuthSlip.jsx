import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import CollageCanvas from "./CollageCanvas.jsx";
import Typewriter from "./Typewriter.jsx";

const TABS = [
  { to: "/login", label: "Log In" },
  { to: "/register", label: "Sign Up" },
];

/** Poster collage beside a frosted-glass card holding the auth forms. */
export default function AuthSlip({ current, children }) {
  return (
    <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-4 py-6 lg:grid-cols-[1.1fr_1fr]">
      <CollageCanvas />
      <div className="auth-card mx-auto w-full max-w-md rounded-3xl p-6 sm:p-8">
        <p className="font-mono text-sm font-bold text-acid" translate="no">
          ADMIT ONE
        </p>
        <h1 aria-label="Your night starts here" className="headline mt-2 text-4xl sm:text-5xl">
          <Typewriter text="Your night starts here" />
        </h1>
        <p className="mt-3 text-cream">
          <span className="font-bold text-acid">Gigs</span>, <span className="font-bold text-acid">theatre</span> and{" "}
          <span className="font-bold text-acid">match days</span>, with your pass on your phone.
        </p>
        <nav aria-label="Account" className="mt-6 grid grid-cols-2 rounded-full border border-white/15 bg-night/60 p-1">
          {TABS.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={tab.to === current ? "page" : undefined}
              className={`relative rounded-full py-2 text-center text-sm font-bold ${tab.to === current ? "text-ink" : "text-cream"}`}
            >
              {tab.to === current && (
                <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-acid" />
              )}
              <span className="relative">{tab.label}</span>
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </main>
  );
}
