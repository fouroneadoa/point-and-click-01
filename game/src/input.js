// input.js — mouse and keyboard: what the pointer is over, what a
// click means, and the keys. One job: turning input into intents.
import { hotspotAt, hotspotById, HOTSPOTS } from "./world.js";
import { decisionButtons } from "./render.js";

export function canvasPos(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  const sx = canvas.width / r.width;
  const sy = canvas.height / r.height;
  return { x: (clientX - r.left) * sx, y: (clientY - r.top) * sy };
}

export function pickTarget(state, view, x, y) {
  // the priced decision eats clicks first
  if (state.phase === "decision") {
    const d = decisionButtons(state);
    if (d) {
      for (const key of ["burn", "keep"]) {
        const b = d[key];
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          return { type: "decision", choice: key };
        }
      }
    }
    return { type: "none" };
  }
  if (x >= 520 && x <= 760 && y >= 4 && y <= 56) {
    return { type: "wait" };
  }
  const h = hotspotAt(x, y);
  if (h) return { type: "hotspot", hotspot: h };
  return { type: "walk", x };
}

export function hoverTarget(state, x, y) {
  if (state.phase === "decision" || state.phase === "dawn") return null;
  return hotspotAt(x, y);
}

export function keyIntent(state, view, key) {
  if (state.phase === "dawn") {
    if (key === "r" || key === "R") return { type: "restart" };
    return { type: "none" };
  }
  if (state.phase === "decision") {
    if (key === "1") return { type: "decision", choice: "burn" };
    if (key === "2") return { type: "decision", choice: "keep" };
    if (key === "Escape") return { type: "none" };
    return { type: "none" };
  }
  if (key >= "1" && key <= "6") {
    const h = HOTSPOTS[Number(key) - 1];
    return h ? { type: "hotspot", hotspot: h } : { type: "none" };
  }
  if (key === "Tab") {
    const i = HOTSPOTS.findIndex((h) => view.hover && h.id === view.hover.id);
    const next = HOTSPOTS[(i + 1) % HOTSPOTS.length];
    return { type: "hover", hotspot: next };
  }
  if (key === "Enter" || key === " ") {
    if (view.hover) return { type: "hotspot", hotspot: view.hover };
    return { type: "none" };
  }
  if (key === "w" || key === "W") return { type: "wait" };
  if (key === "Escape") return { type: "dismiss" };
  return { type: "none" };
}

export { hotspotById };
