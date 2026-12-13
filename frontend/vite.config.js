import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The backend's CORS_ORIGINS allows this origin, so fail rather than move to another port.
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
  // Typing-heavy tests pass 5s on a busy machine or CI runner; the assertions are unchanged.
  test: { environment: "jsdom", setupFiles: "./src/test/setup.js", testTimeout: 20000 },
});
