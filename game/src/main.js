// main.js — the game loop and the wiring: Mara walks to a hotspot,
// the hotspot answers, the clock runs, dawn comes. One job: run it.
import { GAME } from "./config.js";
import { makeRng } from "./rng.js";
import {
  burnJar,
  coinsBanked,
  decisionAvailable,
  jarById,
  newState,
  spendMinutes,
} from "./state.js";
import {
  bramLine,
  gaugeLine,
  lampLine,
  logbookLine,
  windowLine,
} from "./dialogue.js";
import { tickClock } from "./clock.js";
import { render } from "./render.js";
import { canvasPos, hoverTarget, keyIntent, pickTarget } from "./input.js";
import { applyShot, shotFromQuery } from "./shots.js";
import { hotspotById } from "./world.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = GAME.width;
canvas.height = GAME.height;

let state = newState();
let view = {
  maraX: 640,
  maraTarget: 640,
  maraFacing: 1,
  hover: null,
  mouse: null,
  dialogue: null,
  pending: null, // hotspot waiting for Mara to arrive
};

const shot = shotFromQuery(window.location.search);
if (shot) {
  state = applyShot(state, shot.name, shot.seed);
  view.dialogue = state.dialogue || null;
  view.maraX = 450;
  view.maraTarget = 450;
}
state._skyRng = makeRng(state._skyRngSeed || 7);

function say(dialogue) {
  view.dialogue = dialogue;
}

function walkTo(x) {
  view.maraTarget = Math.max(120, Math.min(1160, x));
  view.maraFacing = view.maraTarget >= view.maraX ? 1 : -1;
}

function arriveAndAct() {
  const pending = view.pending;
  view.pending = null;
  if (!pending) return;
  useHotspot(pending);
}

function useHotspot(h) {
  if (state.phase === "dawn" || state.ended) return;
  const dx = Math.abs(view.maraX - h.x);
  if (dx > 90) {
    // Mara walks there first, then the hotspot answers: a click on
    // a far hotspot always queues behind the walk, never acts
    // instantly from across the room.
    view.pending = h;
    walkTo(h.x);
    return;
  }
  walkTo(h.x);
  switch (h.id) {
    case "lamp": {
      if (!state.verseKnown) {
        say(lampLine(state));
        spendMinutes(state, 1);
        return;
      }
      if (!state.lampPrimed) {
        state.lampPrimed = true;
        state.oilBurned = true;
        state.log.push("PRIMED THE LAMP — THE LAST OIL IS SPENT");
        say({
          speaker: "THE BRASS LAMP",
          text: "The key turns. The housing sighs open. The last oil primes her — now only names will light her. Take a jar.",
        });
        spendMinutes(state, GAME.actionCostMin);
        return;
      }
      if (state.carriedJar) {
        if (decisionAvailable(state)) {
          state.phase = "decision";
          say(lampLine(state));
          return;
        }
        const jar = jarById(state.carriedJar);
        burnJar(state, jar.id);
        say({
          speaker: "THE BRASS LAMP",
          text: `${jar.name} burns. The light is blinding — for a second the whole sea is gold. LIGHT ${state.light}/3.`,
        });
        spendMinutes(state, GAME.actionCostMin);
        return;
      }
      say(lampLine(state));
      spendMinutes(state, 1);
      return;
    }
    case "jars": {
      if (state.carriedJar) {
        const jar = jarById(state.carriedJar);
        say({ speaker: "MEMORY JARS", text: `You already carry ${jar.name}. ${jar.note}` });
        return;
      }
      if (state.jarsLeft.length === 0) {
        say({ speaker: "MEMORY JARS", text: "The shelf is empty. Three glasses, three names — all burned or carried." });
        return;
      }
      const id = state.jarsLeft[0];
      state.jarsLeft = state.jarsLeft.slice(1);
      state.carriedJar = id;
      const jar = jarById(id);
      say({ speaker: "MEMORY JARS", text: `You take ${jar.name}. ${jar.note} Carry her to the lamp — or keep her.` });
      spendMinutes(state, 1);
      return;
    }
    case "tube": {
      say(bramLine(state));
      spendMinutes(state, GAME.talkCostMin);
      return;
    }
    case "gauge": {
      const tide = Math.round(((GAME.dawnMinutes - state.minutesLeft) / GAME.dawnMinutes) * 12);
      say(gaugeLine(state, tide));
      state.looked.gauge = true;
      spendMinutes(state, 1);
      return;
    }
    case "logbook": {
      if (!state.verseKnown) {
        state.verseKnown = true;
        state.looked.logbook = true;
        say({
          speaker: "KEEPER'S LOGBOOK",
          text: "Page one, Anna's hand: the Tide Verse. You read it slow, the way she taught you — \u201CLamp, drink the sea. Sea, spare the town.\u201D Now the lamp will answer the key.",
        });
        spendMinutes(state, GAME.talkCostMin);
        return;
      }
      say(logbookLine(state));
      spendMinutes(state, 1);
      return;
    }
    case "window": {
      say(windowLine(state));
      state.looked.window = true;
      spendMinutes(state, 1);
      return;
    }
    default:
      return;
  }
}

function decide(choice) {
  const jar = state.carriedJar ? jarById(state.carriedJar) : null;
  if (!jar) return;
  if (choice === "burn") {
    burnJar(state, jar.id);
    state.decision = "burned";
    state.phase = "night";
    say({
      speaker: "THE BRASS LAMP",
      text: `${jar.name} burns. The light is blinding — the whole sea turns to gold. LIGHT 3/3. Seven boats will see it.`,
    });
    spendMinutes(state, GAME.actionCostMin);
  } else {
    state.decision = "kept";
    state.phase = "night";
    say({
      speaker: "MARA, KEEPER",
      text: `You keep ${jar.name}. The lamp holds at LIGHT 2/3. Four boats will make it home. The other three — you will carry their names instead.`,
    });
  }
}

function waitForDawn() {
  spendMinutes(state, 8);
  say({
    speaker: "MARA, KEEPER",
    text: "You wait. The tide climbs the glass, minute by minute. The lamp drinks, and drinks.",
  });
}

function restart() {
  state = newState();
  state._skyRng = makeRng(7);
  view = {
    maraX: 640,
    maraTarget: 640,
    maraFacing: 1,
    hover: null,
    mouse: null,
    dialogue: null,
    pending: null,
  };
}

function handleIntent(intent) {
  if (!intent) return;
  if (intent.type === "decision") decide(intent.choice);
  else if (intent.type === "wait") waitForDawn();
  else if (intent.type === "restart") restart();
  else if (intent.type === "dismiss") view.dialogue = null;
  else if (intent.type === "hover") view.hover = intent.hotspot;
  else if (intent.type === "hotspot") useHotspot(intent.hotspot);
  else if (intent.type === "walk") {
    view.pending = null;
    walkTo(intent.x);
  }
}

canvas.addEventListener("mousemove", (e) => {
  const p = canvasPos(canvas, e.clientX, e.clientY);
  view.mouse = p;
  view.hover = hoverTarget(state, p.x, p.y);
  canvas.style.cursor = view.hover || state.phase === "decision" ? "pointer" : "default";
});

canvas.addEventListener("click", (e) => {
  const p = canvasPos(canvas, e.clientX, e.clientY);
  handleIntent(pickTarget(state, view, p.x, p.y));
});

canvas.addEventListener("mouseleave", () => {
  view.mouse = null;
  view.hover = null;
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Tab") e.preventDefault();
  handleIntent(keyIntent(state, view, e.key));
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tickClock(state, state._frozen === true, dt);
  // Mara walks
  const dx = view.maraTarget - view.maraX;
  if (Math.abs(dx) > 2) {
    const step = Math.sign(dx) * 520 * dt;
    view.maraX += Math.abs(step) >= Math.abs(dx) ? dx : step;
    if (Math.abs(view.maraTarget - view.maraX) <= 2 && view.pending) arriveAndAct();
  }
  // the sky's stars and rain are drawn from a fresh seeded rng
  state._skyRng = makeRng(state._skyRngSeed || 7);
  render(ctx, state, view, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A handle for play-testing and screenshots: window.__game.
window.__game = {
  state: () => state,
  coins: () => coinsBanked(state),
  use: (id) => useHotspot(hotspotById(id)),
  decide: (c) => decide(c),
  restart,
};
