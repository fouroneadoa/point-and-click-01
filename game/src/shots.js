// shots.js — the four screenshot presets. Each one sets an exact,
// deterministic game state and freezes the clock, so a screenshot
// is a real render of the game's own code at a chosen moment.
// ?shot=climax | setup | mid | dawn, with &seed=1 for the sky.
import { bramLine, lampLine } from "./dialogue.js";
import { newState } from "./state.js";

function baseState(seed) {
  const s = newState();
  s._shotTime = 4.2;
  s._frozen = true;
  s._skyRngSeed = seed;
  return s;
}

export function applyShot(state, name, seed) {
  const s = baseState(seed);
  if (name === "setup") {
    s.minutesLeft = 48;
    s.dialogue = bramLine(s);
    return s;
  }
  if (name === "mid") {
    s.minutesLeft = 29;
    s.verseKnown = true;
    s.lampPrimed = true;
    s.oilBurned = true;
    s.burned = ["anna"];
    s.jarsLeft = ["tom", "ella"];
    s.carriedJar = "tom";
    s.light = 1;
    s.talked = 2;
    s.dialogue = bramLine(s);
    s.log.push("BURNED ANNA — LIGHT 1/3");
    return s;
  }
  if (name === "dawn") {
    // The full-win dawn: all three names burned, LIGHT 3/3, seven
    // boats home, 1,200 coins banked, no name kept.
    s.minutesLeft = 0;
    s.verseKnown = true;
    s.lampPrimed = true;
    s.oilBurned = true;
    s.burned = ["anna", "tom", "ella"];
    s.jarsLeft = [];
    s.carriedJar = null;
    s.light = 3;
    s.phase = "dawn";
    s.ended = true;
    s.log.push("BURNED ANNA — LIGHT 1/3");
    s.log.push("BURNED TOM — LIGHT 2/3");
    s.log.push("BURNED ELLA — LIGHT 3/3");
    return s;
  }
  // climax (the cover): LIGHT 2/3, one name left, the tide at the
  // glass, seven minutes to dawn, the priced decision open.
  s.minutesLeft = 7;
  s.verseKnown = true;
  s.lampPrimed = true;
  s.oilBurned = true;
  s.burned = ["anna", "tom"];
  s.jarsLeft = [];
  s.carriedJar = "ella";
  s.light = 2;
  s.talked = 3;
  s.phase = "decision";
  s.log.push("BURNED ANNA — LIGHT 1/3");
  s.log.push("BURNED TOM — LIGHT 2/3");
  s.dialogue = lampLine(s);
  return s;
}

export function shotFromQuery(query) {
  const q = new URLSearchParams(query);
  const name = q.get("shot");
  if (!name) return null;
  const seed = Number(q.get("seed") || 1);
  return { name, seed };
}
