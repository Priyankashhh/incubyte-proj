import { useLoad } from "../lib/useLoad.js";

export default function Events() {
  useLoad("/api/events");
  return <h1>You are invited</h1>;
}
