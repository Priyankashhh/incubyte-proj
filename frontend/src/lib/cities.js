// [name, latitude, longitude, other spellings an event might use]
const CITIES = [
  ["Ahmedabad", 23.02, 72.57],
  ["Bengaluru", 12.97, 77.59, "Bangalore"],
  ["Bhopal", 23.26, 77.41],
  ["Bhubaneswar", 20.3, 85.82],
  ["Chandigarh", 30.73, 76.78],
  ["Chennai", 13.08, 80.27, "Madras"],
  ["Coimbatore", 11.02, 76.96],
  ["Delhi", 28.61, 77.21, "New Delhi"],
  ["Guwahati", 26.14, 91.74],
  ["Gurugram", 28.46, 77.03, "Gurgaon"],
  ["Hyderabad", 17.39, 78.49],
  ["Indore", 22.72, 75.86],
  ["Jaipur", 26.91, 75.79],
  ["Kochi", 9.93, 76.27, "Cochin"],
  ["Kolkata", 22.57, 88.36, "Calcutta"],
  ["Lucknow", 26.85, 80.95],
  ["Mumbai", 19.08, 72.88, "Bombay"],
  ["Nagpur", 21.15, 79.09],
  ["Noida", 28.54, 77.39],
  ["Panaji", 15.49, 73.83, "Goa"],
  ["Patna", 25.59, 85.14],
  ["Pune", 18.52, 73.86],
  ["Surat", 21.17, 72.83],
  ["Visakhapatnam", 17.69, 83.22, "Vizag"],
  ["Amsterdam", 52.37, 4.9],
  ["Bangkok", 13.76, 100.5],
  ["Berlin", 52.52, 13.41],
  ["Dubai", 25.2, 55.27],
  ["London", 51.51, -0.13],
  ["Los Angeles", 34.05, -118.24],
  ["New York", 40.71, -74.01],
  ["Paris", 48.86, 2.35],
  ["San Francisco", 37.77, -122.42],
  ["Singapore", 1.35, 103.82],
  ["Sydney", -33.87, 151.21],
  ["Tokyo", 35.68, 139.69],
  ["Toronto", 43.65, -79.38],
];

export const CITY_NAMES = CITIES.map(([name]) => name);
export const MAX_KM = 100;

const radians = (degrees) => (degrees * Math.PI) / 180;

/** Great-circle (haversine) distance. */
function km(lat1, lon1, lat2, lon2) {
  const a =
    Math.sin(radians(lat2 - lat1) / 2) ** 2 +
    Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(radians(lon2 - lon1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

/** The closest listed city within MAX_KM, or null. Runs entirely in the browser. */
export function nearestCity(latitude, longitude) {
  const byDistance = CITIES.map(([name, lat, lon]) => [km(latitude, longitude, lat, lon), name]);
  const [distance, name] = byDistance.sort((a, b) => a[0] - b[0])[0];
  return distance <= MAX_KM ? name : null;
}

export function isIn(event, cityName) {
  const [name, , , ...others] = CITIES.find(([city]) => city === cityName) ?? [cityName];
  const spelled = (event.city ?? "").trim().toLowerCase();
  return [name, ...others].some((spelling) => spelling.toLowerCase() === spelled);
}
