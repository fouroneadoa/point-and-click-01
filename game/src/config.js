// config.js — tuning, prices and every line of story text for
// THE LIGHTHOUSE THAT ATE THE TIDE. One job: constants + copy.
export const GAME = {
  title: "THE LIGHTHOUSE THAT ATE THE TIDE",
  width: 1280,
  height: 800,
  dawnMinutes: 48,          // one night: 48 game-minutes to dawn
  actionCostMin: 4,         // walk + use costs 4 minutes
  lookCostMin: 1,
  talkCostMin: 2,
  lightCoinValue: 400,      // each LIGHT banked at dawn
  memoryKeepValue: 100,     // each memory kept at dawn
  boatsTotal: 7,
  stormPercent: 78,
};

export const PRICES = {
  burnOilLight: 1,          // primed oil burns for +1 LIGHT, once
  burnJarLight: 1,          // each memory jar burns for +1 LIGHT
  boatsAtLight: [0, 2, 4, 7], // LIGHT 0..3 -> boats that make it home
};

// The three memory jars on the shelf. The last one left is the
// priced decision: burn it for the third LIGHT or keep the name.
export const JARS = [
  { id: "anna", name: "ANNA", note: "She taught you the Tide Verse." },
  { id: "tom", name: "TOM", note: "He built this lamp with his own hands." },
  { id: "ella", name: "ELLA", note: "Your daughter. She is seven. She is waiting." },
];

export const VERSE =
  "Read it slow, the way Anna taught you: " +
  "\u201CLamp, drink the sea. Sea, spare the town.\u201D";

export const OBJECTIVE = "LIGHT THE LAMP 3/3 BEFORE DAWN";

export const HELP =
  "Click a glowing hotspot, or press 1-6. ENTER uses it. " +
  "Carry a jar to the lamp to burn it. Click the clock (or press W) " +
  "to wait 8 minutes. The tide does not wait.";
