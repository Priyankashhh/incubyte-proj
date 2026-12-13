import Hero from "../components/Hero.jsx";
import { useLoad } from "../lib/useLoad.js";

export default function Events() {
  const { data: events } = useLoad("/api/events");
  return <Hero events={events} onOpen={() => {}} />;
}
