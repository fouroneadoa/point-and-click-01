// world.js — the lamp room: its six hotspots, what each one answers,
// and the two objects in the inventory strip. One job: the map.
export const HOTSPOTS = [
  {
    id: "lamp",
    label: "THE BRASS LAMP",
    verb: "USE",
    x: 640, y: 300, r: 110,
    hint: "The lamp drinks the sea. It is thirsty.",
  },
  {
    id: "jars",
    label: "MEMORY JARS",
    verb: "TAKE",
    x: 1085, y: 300, r: 85,
    hint: "Three names in glass. Each one burns for one LIGHT.",
  },
  {
    id: "tube",
    label: "SPEAKING TUBE",
    verb: "TALK",
    x: 195, y: 330, r: 80,
    hint: "Bram, the harbormaster, is on the other end.",
  },
  {
    id: "gauge",
    label: "TIDE GAUGE",
    verb: "LOOK",
    x: 905, y: 185, r: 70,
    hint: "Brass needle, rising water. It never lies.",
  },
  {
    id: "logbook",
    label: "KEEPER'S LOGBOOK",
    verb: "READ",
    x: 330, y: 520, r: 75,
    hint: "Anna's handwriting. The Tide Verse is on page one.",
  },
  {
    id: "window",
    label: "THE GREAT WINDOW",
    verb: "LOOK",
    x: 640, y: 520, r: 95,
    hint: "Seven boats on dry sand. The sea is climbing the glass.",
  },
];

export const INVENTORY = [
  { id: "key", name: "BRASS KEY", note: "Opens the lamp housing." },
  { id: "jar", name: "MEMORY JAR", note: "Carry a name to the lamp." },
];

export function hotspotAt(x, y) {
  let best = null;
  let bestD = Infinity;
  for (const h of HOTSPOTS) {
    const d = Math.hypot(x - h.x, y - h.y);
    if (d <= h.r + 14 && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) || null;
}
