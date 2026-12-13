const BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

export async function api(path, { method = "GET", body } = {}) {
  const session = JSON.parse(localStorage.getItem("session"));
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (session) headers.Authorization = `Bearer ${session.token}`;

  let response;
  try {
    response = await fetch(BASE + path, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new Error("Could not reach the box office. Check your connection and try again.");
  }
  // A 401 from login is a wrong password, not an expired session.
  if (response.status === 401 && path !== "/api/auth/login") onUnauthorized();
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = typeof data?.detail === "string" ? data.detail : null;
    throw new Error(detail ?? "Something went wrong at the box office. Try again.");
  }
  return data;
}
