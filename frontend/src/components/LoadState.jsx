import Waking from "./Waking.jsx";

/** The slow and failed states of a page's first load; nothing otherwise. */
export default function LoadState({ load }) {
  if (load.slow) return <Waking />;
  if (!load.error) return null;
  return (
    <div role="alert" className="error mx-auto my-4 flex max-w-6xl flex-wrap items-center gap-4">
      <span>{load.error}</span>
      <button type="button" className="btn btn-line text-base" onClick={load.reload}>
        Try again
      </button>
    </div>
  );
}
