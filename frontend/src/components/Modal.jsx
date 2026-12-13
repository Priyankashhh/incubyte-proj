import { useEffect, useRef, useState } from "react";

/** A native modal dialog, so the focus trap and Escape come with the browser. */
export default function Modal({ titleId, initialFocus, onClose, children }) {
  const dialog = useRef(null);
  const [opener] = useState(() => document.activeElement);

  useEffect(() => {
    dialog.current.showModal();
    // Not autoFocus: that runs before the dialog is open, where a browser ignores it.
    if (initialFocus) dialog.current.querySelector(initialFocus)?.focus();
    return () => opener?.focus();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto max-h-[92svh] w-[min(38rem,calc(100%-1.5rem))] overflow-y-auto overscroll-contain rounded-3xl border border-white/20 bg-wine/95 p-0 text-white backdrop:bg-night/80 backdrop:backdrop-blur-sm"
    >
      {children}
    </dialog>
  );
}
