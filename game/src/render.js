// render.js — every pixel of the game: the lamp room, the sea the
// lighthouse drinks, Mara, the HUD, the dialogue, the inventory,
// the priced decision and the dawn receipt. One job: painting.
import { GAME, JARS, OBJECTIVE } from "./config.js";
import { boatsHome, coinsBanked, jarById, tideMeters } from "./state.js";
import { formatClock } from "./clock.js";
import { HOTSPOTS } from "./world.js";

const W = GAME.width;
const H = GAME.height;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align = "left") {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, lh, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const words = s.split(" ");
  let line = "";
  let cy = y;
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}

function drawSky(ctx, rng) {
  const g = ctx.createLinearGradient(0, 58, 0, 560);
  g.addColorStop(0, "#0a1230");
  g.addColorStop(0.6, "#12244d");
  g.addColorStop(1, "#1d3a5f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 58, W, 502);
  // stars
  ctx.fillStyle = "#cfe0ff";
  for (let i = 0; i < 90; i++) {
    const x = rng() * W;
    const y = 66 + rng() * 300;
    const a = 0.25 + rng() * 0.6;
    ctx.globalAlpha = a;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon, inside the great window, clear of the mullion and gauge
  ctx.fillStyle = "#f4ead0";
  ctx.beginPath();
  ctx.arc(760, 205, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9cba6";
  ctx.beginPath();
  ctx.arc(752, 199, 5, 0, Math.PI * 2);
  ctx.arc(769, 211, 4, 0, Math.PI * 2);
  ctx.fill();
  // rain streaks
  ctx.strokeStyle = "rgba(180,200,235,0.35)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 46; i++) {
    const x = rng() * W;
    const y = 70 + rng() * 460;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
}

// The twist, drawn: the sea spirals UP out of the water and into
// the lamp. Seven boats sit on dry sand below it.
function drawSeaSpiral(ctx, light, t) {
  // dry seabed
  ctx.fillStyle = "#5a4632";
  ctx.fillRect(380, 500, 520, 60);
  ctx.fillStyle = "#6b5844";
  for (let i = 0; i < 24; i++) {
    ctx.fillRect(390 + i * 21, 516 + ((i * 7) % 13), 12, 3);
  }
  // seven boats on the sand
  for (let i = 0; i < 7; i++) {
    const bx = 415 + i * 66;
    const by = 505 + (i % 2) * 8;
    ctx.fillStyle = "#2b1f16";
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 44, by);
    ctx.lineTo(bx + 36, by + 14);
    ctx.lineTo(bx + 8, by + 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#2b1f16";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 22, by);
    ctx.lineTo(bx + 22, by - 26);
    ctx.stroke();
    ctx.fillStyle = "#e8dcc0";
    ctx.beginPath();
    ctx.moveTo(bx + 22, by - 26);
    ctx.lineTo(bx + 22, by - 2);
    ctx.lineTo(bx + 40, by - 2);
    ctx.closePath();
    ctx.fill();
  }
  // the spiral: water climbing from the sea into the lamp
  ctx.save();
  ctx.translate(640, 500);
  for (let k = 0; k < 5; k++) {
    const r = 150 - k * 26;
    const a0 = t * 0.12 + k * 1.1;
    ctx.strokeStyle = `rgba(120,190,255,${0.75 - k * 0.12})`;
    ctx.lineWidth = 13 - k * 2;
    ctx.beginPath();
    for (let a = a0; a < a0 + Math.PI * 1.5; a += 0.12) {
      const px = Math.cos(a) * r;
      const py = -Math.abs(Math.sin(a)) * r * 0.55 - k * 34;
      if (a === a0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
  // the twist, written on the map — split around the window mullion
  text(ctx, "THE SEA CLIMBS", 620, 150, "700 13px Georgia, serif", "#9fc4e8", "right");
  text(ctx, "INTO THE LAMP", 660, 150, "700 13px Georgia, serif", "#9fc4e8", "left");
}

function drawLampRoom(ctx, state) {
  // stone walls
  ctx.fillStyle = "#3a3348";
  ctx.fillRect(0, 58, 380, 502);
  ctx.fillRect(900, 58, 380, 502);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2;
  for (let y = 90; y < 560; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(380, y);
    ctx.moveTo(900, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // great window arch
  ctx.fillStyle = "#0a1230";
  ctx.beginPath();
  ctx.moveTo(380, 560);
  ctx.lineTo(380, 180);
  ctx.quadraticCurveTo(640, 70, 900, 180);
  ctx.lineTo(900, 560);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  drawSky(ctx, state._skyRng);
  drawSeaSpiral(ctx, state.light, state._shotTime ?? 0);
  ctx.restore();
  // window frame
  ctx.strokeStyle = "#241d16";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(380, 560);
  ctx.lineTo(380, 180);
  ctx.quadraticCurveTo(640, 70, 900, 180);
  ctx.lineTo(900, 560);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(640, 92);
  ctx.lineTo(640, 560);
  ctx.moveTo(380, 330);
  ctx.lineTo(900, 330);
  ctx.stroke();
  // floor
  ctx.fillStyle = "#4a3423";
  ctx.fillRect(0, 560, W, 88);
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  for (let x = 0; x < W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x, 648);
    ctx.stroke();
  }
}

function drawLamp(ctx, state, t) {
  const cx = 640;
  const lit = state.light;
  // glow when lit
  if (lit > 0) {
    const glow = ctx.createRadialGradient(cx, 300, 10, cx, 300, 175);
    glow.addColorStop(0, `rgba(255,190,80,${0.3 + lit * 0.1})`);
    glow.addColorStop(1, "rgba(255,190,80,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 190, 120, 380, 360);
    // beam sweeping right
    ctx.save();
    ctx.translate(cx, 300);
    ctx.rotate(0.35 + Math.sin(t * 0.4) * 0.08);
    const beam = ctx.createLinearGradient(0, 0, 420, 0);
    beam.addColorStop(0, "rgba(255,210,110,0.5)");
    beam.addColorStop(1, "rgba(255,210,110,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(420, -70);
    ctx.lineTo(420, 70);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // pedestal
  ctx.fillStyle = "#2e2620";
  ctx.fillRect(cx - 70, 470, 140, 90);
  ctx.fillStyle = "#3a2f26";
  ctx.fillRect(cx - 84, 458, 168, 16);
  // brass body
  ctx.fillStyle = "#8a6a2f";
  rr(ctx, cx - 62, 330, 124, 140, 10);
  ctx.fill();
  ctx.fillStyle = "#a8843a";
  rr(ctx, cx - 62, 330, 124, 26, 10);
  ctx.fill();
  // glass chamber
  const glass = lit > 0 ? "#ffe9a8" : "#5f7d99";
  ctx.fillStyle = glass;
  rr(ctx, cx - 46, 356, 92, 84, 8);
  ctx.fill();
  if (lit > 0) {
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.arc(cx, 398, 26 + lit * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff9d2e";
    ctx.beginPath();
    ctx.arc(cx, 398, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  // cap + finial
  ctx.fillStyle = "#6e5222";
  ctx.beginPath();
  ctx.moveTo(cx - 70, 330);
  ctx.lineTo(cx + 70, 330);
  ctx.lineTo(cx, 268);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c9a44a";
  ctx.beginPath();
  ctx.arc(cx, 262, 9, 0, Math.PI * 2);
  ctx.fill();
  // LIGHT pips on the lamp
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < lit ? "#ffd76a" : "#3a2f26";
    ctx.beginPath();
    ctx.arc(cx - 28 + i * 28, 452, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c9a44a";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawJarShelf(ctx, state) {
  // shelf
  ctx.fillStyle = "#4a3423";
  ctx.fillRect(1000, 380, 210, 14);
  ctx.fillStyle = "#2e2620";
  ctx.fillRect(1000, 394, 12, 60);
  ctx.fillRect(1198, 394, 12, 60);
  // jars
  const all = JARS;
  all.forEach((jar, i) => {
    const x = 1030 + i * 62;
    const y = 330;
    const present = state.jarsLeft.includes(jar.id) || state.carriedJar === jar.id;
    const carried = state.carriedJar === jar.id;
    ctx.globalAlpha = present ? 1 : 0.18;
    ctx.fillStyle = carried ? "#3d5a80" : "#7fb2d9";
    rr(ctx, x, y, 44, 52, 8);
    ctx.fill();
    ctx.fillStyle = "#e8dcc0";
    ctx.fillRect(x + 14, y - 8, 16, 10);
    text(ctx, jar.name, x + 22, y + 30, "700 11px Georgia, serif", "#10203a", "center");
    ctx.globalAlpha = 1;
    if (carried) {
      text(ctx, "CARRIED", x + 22, y + 66, "700 10px Verdana, sans-serif", "#ffd76a", "center");
    }
  });
  text(ctx, "MEMORY JARS — EACH BURNS FOR 1 LIGHT", 1105, 420, "700 11px Verdana, sans-serif", "#c9b48a", "center");
}

function drawSpeakingTube(ctx) {
  ctx.strokeStyle = "#a8843a";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(150, 420);
  ctx.quadraticCurveTo(150, 300, 210, 300);
  ctx.stroke();
  ctx.fillStyle = "#c9a44a";
  ctx.beginPath();
  ctx.moveTo(210, 272);
  ctx.lineTo(258, 292);
  ctx.lineTo(258, 312);
  ctx.lineTo(210, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8a6a2f";
  ctx.beginPath();
  ctx.arc(150, 424, 16, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, "SPEAKING TUBE — BRAM", 195, 452, "700 11px Verdana, sans-serif", "#c9b48a", "center");
}

function drawTideGauge(ctx, state) {
  const cx = 905;
  const cy = 185;
  const tide = tideMeters(state);
  ctx.fillStyle = "#241d16";
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0, Math.PI * 2);
  ctx.fill();
  // red zone
  ctx.strokeStyle = "#b3271e";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 38, -Math.PI * 0.25, Math.PI * 0.25);
  ctx.stroke();
  // needle: tide 0..12m maps -120deg..+30deg
  const ang = (-120 + (tide / 12) * 150) * (Math.PI / 180);
  ctx.strokeStyle = "#10203a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang - Math.PI / 2) * 34, cy + Math.sin(ang - Math.PI / 2) * 34);
  ctx.stroke();
  ctx.fillStyle = "#10203a";
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, `TIDE +${tide}m`, cx, cy + 68, "700 13px Verdana, sans-serif", "#e8a33d", "center");
}

function drawLogbook(ctx, state) {
  ctx.fillStyle = "#2e2620";
  rr(ctx, 250, 540, 170, 84, 8);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.moveTo(262, 552);
  ctx.lineTo(400, 552);
  ctx.lineTo(392, 612);
  ctx.lineTo(270, 612);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a6a2f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(331, 552);
  ctx.lineTo(331, 612);
  ctx.stroke();
  ctx.fillStyle = "#10203a";
  ctx.font = "11px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("Tide Verse,", 272, 572);
  ctx.fillText("p.1 — Anna", 272, 588);
  ctx.fillText(state.verseKnown ? "Ledger p.2" : "Read me.", 340, 572);
  ctx.fillText(state.verseKnown ? `${state.burned.length} burned` : "", 340, 588);
}

function drawMara(ctx, x, facing, walking) {
  const bob = walking ? Math.sin(Date.now() / 90) * 3 : 0;
  const feetY = 622;
  // red coat — readable by silhouette
  ctx.fillStyle = "#a3271e";
  ctx.beginPath();
  ctx.moveTo(x - 26, feetY);
  ctx.lineTo(x - 18, feetY - 78 + bob);
  ctx.lineTo(x + 18, feetY - 78 + bob);
  ctx.lineTo(x + 26, feetY);
  ctx.closePath();
  ctx.fill();
  // belt + collar
  ctx.fillStyle = "#5f130c";
  ctx.fillRect(x - 22, feetY - 44, 44, 6);
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.arc(x, feetY - 92 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  // brass helmet + hair bun
  ctx.fillStyle = "#c9a44a";
  ctx.beginPath();
  ctx.arc(x, feetY - 98 + bob, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#3a2418";
  ctx.beginPath();
  ctx.arc(x + facing * 10, feetY - 96 + bob, 5, 0, Math.PI * 2);
  ctx.fill();
  // arm toward the lamp
  ctx.strokeStyle = "#a3271e";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + facing * 12, feetY - 66 + bob);
  ctx.lineTo(x + facing * 30, feetY - 52 + bob);
  ctx.stroke();
  // boots
  ctx.fillStyle = "#241d16";
  ctx.fillRect(x - 20, feetY - 8, 16, 8);
  ctx.fillRect(x + 4, feetY - 8, 16, 8);
}

function drawHotspots(ctx, state, hoverId, t) {
  for (const h of HOTSPOTS) {
    const hover = hoverId === h.id;
    const pulse = 0.55 + 0.35 * Math.sin(t * 2.4 + h.x);
    ctx.strokeStyle = hover ? "#ffd76a" : `rgba(255,215,106,${pulse})`;
    ctx.lineWidth = hover ? 4 : 3;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * 0.62 + (hover ? 6 : 0), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hover ? "rgba(255,215,106,0.16)" : "rgba(255,215,106,0.06)";
    ctx.fill();
    // label plate
    const label = `${h.verb} — ${h.label}`;
    ctx.font = "700 13px Verdana, sans-serif";
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = "rgba(10,16,32,0.85)";
    rr(ctx, h.x - w / 2, h.y + h.r * 0.62 + 8, w, 24, 6);
    ctx.fill();
    ctx.strokeStyle = hover ? "#ffd76a" : "rgba(255,215,106,0.6)";
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, label, h.x, h.y + h.r * 0.62 + 25, "700 13px Verdana, sans-serif", hover ? "#ffd76a" : "#e8dcc0", "center");
  }
}

function drawHUD(ctx, state, view) {
  ctx.fillStyle = "#0a1020";
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = "#ffd76a";
  ctx.fillRect(0, 58, W, 2);
  text(ctx, GAME.title, 20, 36, "700 20px Georgia, serif", "#ffd76a");
  // clock — the biggest number in the HUD
  text(ctx, `DAWN IN ${formatClock(state.minutesLeft)}`, 640, 38, "700 26px Verdana, sans-serif", state.minutesLeft <= 10 ? "#ff6a4d" : "#ffffff", "center");
  const tide = tideMeters(state);
  text(ctx, `TIDE +${tide}m`, 880, 36, "700 17px Verdana, sans-serif", tide >= 10 ? "#ff6a4d" : "#e8a33d");
  text(ctx, `STORM ${GAME.stormPercent}%`, 1000, 36, "700 17px Verdana, sans-serif", "#9fc4e8");
  text(ctx, `BOATS ${GAME.boatsTotal}`, 1120, 36, "700 17px Verdana, sans-serif", "#e8dcc0");
  // LIGHT pips
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < state.light ? "#ffd76a" : "#3a2f26";
    ctx.beginPath();
    ctx.arc(1210 + i * 20, 28, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, `LIGHT ${state.light}/3`, 1196, 52, "700 11px Verdana, sans-serif", "#ffd76a", "center");
  text(ctx, "CLICK CLOCK TO WAIT 8 MIN", 640, 54, "10px Verdana, sans-serif", "#5a6a85", "center");
}

function drawDialogueBox(ctx, dialogue) {
  ctx.fillStyle = "#0d1526";
  ctx.fillRect(0, 648, W, 76);
  ctx.fillStyle = "#ffd76a";
  ctx.fillRect(0, 648, W, 2);
  if (!dialogue) {
    text(ctx, "MARA, KEEPER OF THE TIDE-EATER LIGHT", 24, 678, "700 13px Verdana, sans-serif", "#ffd76a");
    text(ctx, "The lamp drinks the sea. The sea is coming back at dawn. Light her three times — or lose the seven boats.", 24, 702, "15px Georgia, serif", "#e8dcc0");
    return;
  }
  text(ctx, dialogue.speaker, 24, 676, "700 13px Verdana, sans-serif", "#ffd76a");
  wrapText(ctx, dialogue.text, 24, 702, 1232, 20, "16px Georgia, serif", "#ffffff");
}

function drawInventory(ctx, state, view) {
  ctx.fillStyle = "#0a1020";
  ctx.fillRect(0, 724, W, 76);
  ctx.fillStyle = "#ffd76a";
  ctx.fillRect(0, 724, W, 2);
  text(ctx, "INVENTORY", 20, 752, "700 12px Verdana, sans-serif", "#8fa8c8");
  // slot 1: brass key
  ctx.fillStyle = "#1d3a5f";
  rr(ctx, 20, 758, 150, 34, 6);
  ctx.fill();
  ctx.strokeStyle = "#c9a44a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(40, 775, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(47, 775);
  ctx.lineTo(66, 775);
  ctx.stroke();
  text(ctx, "BRASS KEY", 76, 780, "700 13px Verdana, sans-serif", "#e8dcc0");
  // slot 2: memory jar (or empty)
  ctx.fillStyle = state.carriedJar ? "#1d3a5f" : "#141c2e";
  rr(ctx, 182, 758, 210, 34, 6);
  ctx.fill();
  if (state.carriedJar) {
    const jar = jarById(state.carriedJar);
    ctx.fillStyle = "#7fb2d9";
    rr(ctx, 198, 766, 18, 20, 4);
    ctx.fill();
    text(ctx, `JAR "${jar.name}"`, 226, 780, "700 13px Verdana, sans-serif", "#ffd76a");
  } else {
    ctx.strokeStyle = "#3a4a63";
    ctx.lineWidth = 2;
    rr(ctx, 182, 758, 210, 34, 6);
    ctx.stroke();
    text(ctx, "JAR — (empty hands)", 226, 780, "13px Verdana, sans-serif", "#5a6a85");
  }
  // objective, right
  text(ctx, `OBJECTIVE: ${OBJECTIVE}`, 1260, 752, "700 13px Verdana, sans-serif", "#ffd76a", "right");
  text(ctx, `BANKED ${coinsBanked(state)} COINS  ·  ${state.burned.length} NAMES BURNED  ·  ${state.jarsLeft.length + (state.carriedJar ? 1 : 0)} NAMES KEPT`, 1260, 778, "12px Verdana, sans-serif", "#8fa8c8", "right");
}

export function decisionButtons(state) {
  const jar = state.carriedJar ? jarById(state.carriedJar) : null;
  if (!jar) return null;
  const burnBanked = 3 * GAME.lightCoinValue;
  const keepBanked = 2 * GAME.lightCoinValue + GAME.memoryKeepValue;
  return {
    jar,
    burn: { x: 240, y: 470, w: 380, h: 84, label: `BURN "${jar.name}"`, sub: `LIGHT 3/3 · 7 BOATS HOME · BANK ${burnBanked.toLocaleString()} COINS` },
    keep: { x: 660, y: 470, w: 380, h: 84, label: `KEEP "${jar.name}"`, sub: `LIGHT 2/3 · 4 BOATS HOME · BANK ${keepBanked} COINS` },
  };
}

function drawDecisionPanel(ctx, state) {
  const d = decisionButtons(state);
  if (!d) return;
  ctx.fillStyle = "rgba(5,8,18,0.82)";
  ctx.fillRect(0, 58, W, 590);
  ctx.fillStyle = "#120d08";
  rr(ctx, 190, 120, 900, 470, 12);
  ctx.fill();
  ctx.strokeStyle = "#ffd76a";
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, "THE LAST LIGHT", 640, 168, "700 22px Georgia, serif", "#e8a33d", "center");
  // hero headline: the priced decision, the biggest text in the frame
  text(ctx, `BURN "${d.jar.name}"?`, 640, 240, "700 64px Georgia, serif", "#ffd76a", "center");
  wrapText(ctx, `One LIGHT left. One name left. The lamp is thirsty, the tide is at the glass, and ${d.jar.name} is warm in your hands.`, 280, 286, 720, 26, "18px Georgia, serif", "#ffffff");
  text(ctx, `DAWN IN ${formatClock(state.minutesLeft)}  ·  TIDE +${tideMeters(state)}m  ·  7 BOATS ON DRY SAND`, 640, 360, "700 15px Verdana, sans-serif", "#ff6a4d", "center");
  for (const key of ["burn", "keep"]) {
    const b = d[key];
    ctx.fillStyle = key === "burn" ? "#7a1e12" : "#1d3a5f";
    rr(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.strokeStyle = "#ffd76a";
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + 34, "700 22px Verdana, sans-serif", "#ffffff", "center");
    text(ctx, b.sub, b.x + b.w / 2, b.y + 62, "700 13px Verdana, sans-serif", "#ffd76a", "center");
  }
  text(ctx, "Press 1 to BURN, 2 to KEEP — or click.", 640, 584, "13px Verdana, sans-serif", "#8fa8c8", "center");
}

function drawDawnReceipt(ctx, state) {
  const boats = boatsHome(state);
  const banked = coinsBanked(state);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#f4b95e");
  g.addColorStop(0.55, "#e87e4d");
  g.addColorStop(1, "#7a3a52");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // sun
  ctx.fillStyle = "#fff3c4";
  ctx.beginPath();
  ctx.arc(640, 300, 90, 0, Math.PI * 2);
  ctx.fill();
  // sea returns
  ctx.fillStyle = "#2e6b8a";
  ctx.fillRect(0, 560, W, 240);
  ctx.fillStyle = "#3d84a8";
  for (let i = 0; i < 20; i++) {
    ctx.fillRect((i * 137) % W, 580 + (i % 3) * 40, 90, 4);
  }
  // boats home
  for (let i = 0; i < boats; i++) {
    const bx = 200 + i * 130;
    ctx.fillStyle = "#1c1210";
    ctx.beginPath();
    ctx.moveTo(bx, 620);
    ctx.lineTo(bx + 70, 620);
    ctx.lineTo(bx + 58, 640);
    ctx.lineTo(bx + 12, 640);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.moveTo(bx + 35, 620);
    ctx.lineTo(bx + 35, 570);
    ctx.lineTo(bx + 62, 620);
    ctx.closePath();
    ctx.fill();
  }
  text(ctx, "DAWN", 640, 130, "700 84px Georgia, serif", "#fff3c4", "center");
  const verdict =
    state.light >= 3
      ? "THREE LIGHTS. SEVEN BOATS HOME."
      : state.light === 2
        ? "TWO LIGHTS. FOUR BOATS HOME — THREE LOST TO THE TIDE."
        : state.light === 1
          ? "ONE LIGHT. TWO BOATS HOME — FIVE LOST TO THE TIDE."
          : "NO LIGHT. THE TIDE TOOK THE HARBOR.";
  text(ctx, verdict, 640, 190, "700 26px Georgia, serif", "#1c1210", "center");
  // ledger
  const keptNames = [...state.jarsLeft];
  if (state.carriedJar) keptNames.push(state.carriedJar);
  const burnedNames = state.burned.map((id) => jarById(id).name).join(", ") || "—";
  const keptList = keptNames.map((id) => jarById(id).name).join(", ") || "—";
  text(ctx, `NAMES BURNED: ${burnedNames}`, 640, 420, "700 18px Georgia, serif", "#fff3c4", "center");
  text(ctx, `NAMES KEPT: ${keptList}`, 640, 452, "700 18px Georgia, serif", "#fff3c4", "center");
  text(ctx, `BANKED ${banked.toLocaleString()} COINS`, 640, 520, "700 40px Verdana, sans-serif", "#fff3c4", "center");
  text(ctx, "Press R to keep again — the tide always comes back.", 640, 700, "15px Georgia, serif", "#fff3c4", "center");
}

export function drawCursorTag(ctx, view) {
  if (!view.hover || !view.mouse) return;
  const h = view.hover;
  const label = `${h.verb} — ${h.label}`;
  ctx.font = "700 13px Verdana, sans-serif";
  const w = ctx.measureText(label).width + 16;
  const x = Math.min(view.mouse.x + 18, W - w - 8);
  const y = Math.max(view.mouse.y - 34, 66);
  ctx.fillStyle = "rgba(10,16,32,0.92)";
  rr(ctx, x, y, w, 24, 6);
  ctx.fill();
  ctx.strokeStyle = "#ffd76a";
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, label, x + 8, y + 17, "700 13px Verdana, sans-serif", "#ffd76a");
}

export function render(ctx, state, view, nowMs) {
  const t = (state._shotTime ?? nowMs / 1000) || 0;
  if (state.phase === "dawn") {
    drawDawnReceipt(ctx, state);
    return;
  }
  drawLampRoom(ctx, state);
  drawJarShelf(ctx, state);
  drawSpeakingTube(ctx);
  drawTideGauge(ctx, state);
  drawLogbook(ctx, state);
  drawLamp(ctx, state, t);
  const walking = Math.abs((view.maraTarget ?? view.maraX) - view.maraX) > 2;
  drawMara(ctx, view.maraX, view.maraFacing, walking);
  drawHotspots(ctx, state, view.hover ? view.hover.id : null, t);
  drawHUD(ctx, state, view);
  drawDialogueBox(ctx, view.dialogue);
  drawInventory(ctx, state, view);
  if (state.phase === "decision") drawDecisionPanel(ctx, state);
  drawCursorTag(ctx, view);
}
