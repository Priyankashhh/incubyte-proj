import { cleanup, configure } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, vi } from "vitest";

// findBy* gives up after 1s by default, too little for a loaded CI runner.
configure({ asyncUtilTimeout: 5000 });

// jsdom draws nothing, so animations jump straight to their end.
MotionGlobalConfig.skipAnimations = true;

// jsdom has no modal dialogs. Like a browser, opening one moves focus to its first control.
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute("open", "");
  this.querySelector("button, input, select, textarea, a[href]")?.focus();
};
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute("open");
};

// jsdom has no scrolling either.
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
