// Unsplash photo ids, hotlinked as Unsplash asks. Each was checked to load and match its category.
const PHOTOS = {
  concert: [
    "1459749411175-04bf5292ceea",
    "1470229722913-7c0e2dbbafd3",
    "1540039155733-5bb30b53aa14",
    "1501386761578-eac5c94b800a",
    "1493225457124-a3eb161ffa5f",
    "1533174072545-7a4b6ad7a6c3",
  ],
  conference: ["1540575467063-178a50c2df87", "1505373877841-8d25f7d46678", "1475721027785-f74eccf877e2"],
  sports: ["1461896836934-ffe607ba8211", "1531415074968-036ba1b575da"],
  theatre: [
    "1503095396549-807759245b35",
    "1585699324551-f6c309eedeca",
    "1527224857830-43a7acc85260",
    "1507676184212-d03ab07a01bf",
  ],
  other: [
    "1516450360452-9312f5e86fc7",
    "1492684223066-81342ee5ff30",
    "1567593810070-7a3d471af022",
    "1514525253161-7a46d19cd819",
  ],
};

const GRADIENTS = [
  "linear-gradient(135deg, #7a122b, #2b0710 55%, #b45309)",
  "linear-gradient(160deg, #b45309, #5c0e22 45%, #180408)",
  "linear-gradient(120deg, #2b0710, #9f1239 60%, #f59e0b)",
];

export const photo = (id, width = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=70`;

export function getEventArtwork(event) {
  let hash = 0;
  for (const char of String(event.code ?? event.id)) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const photos = PHOTOS[event.category] ?? PHOTOS.other;
  return { src: photo(photos[hash % photos.length]), fallback: GRADIENTS[hash % GRADIENTS.length] };
}
