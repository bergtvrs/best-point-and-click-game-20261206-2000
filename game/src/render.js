// Drawing only: the world's state in, pixels out. The 1280x800 playfield is scaled to fit
// the window and centred. Every background is painted here with canvas shapes — sunset sky,
// teak warung, clay stove, old well, heirloom storehouse — no image files, no network.
// Hotspot labels are always drawn so the scene reads as a point-and-click game at a glance.
import { FIELD, FONT, GROUND_Y, LAYOUT, PALETTE, UI_FONT } from './config.js';
import { ITEMS } from './inventory.js';
import { ENDINGS, MOTIFS, MOTIF_ORDER, objective } from './dialogue.js';
import { ROOMS, hotspotsIn } from './world.js';
import { endingButtons, inventorySlots, motifTiles, roomTabs } from './input.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

const fonts = new Map();
function font(size, serif) {
  const key = `${size}|${serif ? 's' : 'u'}`;
  if (!fonts.has(key)) fonts.set(key, `${serif ? 'italic ' : ''}${size}px ${serif ? FONT : UI_FONT}`);
  return fonts.get(key);
}

function wrapText(context, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, serif) {
    context.font = font(size, serif);
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function pill(x, y, w, h, fill, edge) {
    context.fillStyle = fill;
    context.beginPath();
    context.roundRect(x, y, w, h, 8);
    context.fill();
    if (edge) {
      context.strokeStyle = edge;
      context.lineWidth = 1.5;
      context.stroke();
    }
  }

  // ---- painted sky and ground shared by the two outdoor rooms ----

  function drawSunsetSky() {
    const g = context.createLinearGradient(0, LAYOUT.scene.y, 0, LAYOUT.scene.y + LAYOUT.scene.height);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = g;
    context.fillRect(0, LAYOUT.scene.y, FIELD.width, LAYOUT.scene.height);
    // Low sun, half sunk behind the roofs.
    context.fillStyle = PALETTE.sun;
    context.beginPath();
    context.arc(1050, 330, 46, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(255, 217, 138, 0.25)';
    context.beginPath();
    context.arc(1050, 330, 74, 0, Math.PI * 2);
    context.fill();
    // Birds, far away.
    context.strokeStyle = 'rgba(43, 29, 18, 0.7)';
    context.lineWidth = 2;
    for (const [bx, by] of [[220, 130], [300, 105], [700, 150]]) {
      context.beginPath();
      context.moveTo(bx - 12, by);
      context.quadraticCurveTo(bx - 4, by - 8, bx, by);
      context.quadraticCurveTo(bx + 4, by - 8, bx + 12, by);
      context.stroke();
    }
    // Distant rice fields and palms on the horizon.
    context.fillStyle = PALETTE.leafDark;
    context.fillRect(0, 452, FIELD.width, 14);
    context.fillStyle = PALETTE.leaf;
    for (const px of [60, 380, 1230]) {
      context.fillRect(px, 400, 6, 62);
      for (let f = 0; f < 5; f += 1) {
        context.beginPath();
        context.moveTo(px + 3, 402);
        context.quadraticCurveTo(px - 26 + f * 12, 386 + f * 4, px - 34 + f * 14, 404);
        context.quadraticCurveTo(px - 10 + f * 8, 398, px + 3, 406);
        context.fill();
      }
    }
    // Packed-earth ground.
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, 466, FIELD.width, LAYOUT.scene.y + LAYOUT.scene.height - 466);
    context.fillStyle = PALETTE.groundDark;
    for (let i = 0; i < 26; i += 1) {
      const sx = (i * 173) % FIELD.width;
      context.beginPath();
      context.ellipse(sx, 490 + ((i * 37) % 56), 14, 4, 0, 0, Math.PI * 2);
      context.fill();
    }
  }

  // ---- characters: readable by silhouette ----

  /** Mbah Sari, seated on her bench: grey bun, maroon kebaya, batik sarong. */
  function drawMbahSari(x, y) {
    // Bench.
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(x - 70, y - 34, 150, 12);
    context.fillRect(x - 64, y - 22, 10, 22);
    context.fillRect(x + 64, y - 22, 10, 22);
    // Sarong (seated lap) and kebaya torso.
    context.fillStyle = PALETTE.sarong;
    context.beginPath();
    context.moveTo(x - 42, y - 34);
    context.lineTo(x + 46, y - 34);
    context.lineTo(x + 56, y);
    context.lineTo(x - 52, y);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.kebaya;
    context.beginPath();
    context.moveTo(x - 34, y - 34);
    context.quadraticCurveTo(x - 40, y - 96, x - 22, y - 108);
    context.lineTo(x + 24, y - 108);
    context.quadraticCurveTo(x + 40, y - 96, x + 36, y - 34);
    context.closePath();
    context.fill();
    // Arms resting on the lap.
    context.strokeStyle = PALETTE.skinOld;
    context.lineWidth = 11;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x - 26, y - 96);
    context.quadraticCurveTo(x - 40, y - 60, x - 18, y - 40);
    context.stroke();
    context.beginPath();
    context.moveTo(x + 28, y - 96);
    context.quadraticCurveTo(x + 42, y - 60, x + 20, y - 40);
    context.stroke();
    // Head with grey bun and shawl.
    context.fillStyle = PALETTE.skinOld;
    context.beginPath();
    context.arc(x + 2, y - 128, 22, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#cfc4b4';
    context.beginPath();
    context.arc(x + 2, y - 146, 14, Math.PI, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x + 2, y - 152, 9, 0, Math.PI * 2);
    context.fill();
    // Shawl over the shoulders.
    context.fillStyle = '#e8dcc0';
    context.beginPath();
    context.moveTo(x - 26, y - 104);
    context.quadraticCurveTo(x + 2, y - 118, x + 30, y - 104);
    context.lineTo(x + 24, y - 92);
    context.quadraticCurveTo(x + 2, y - 102, x - 20, y - 92);
    context.closePath();
    context.fill();
    // Eyes and a warm smile.
    context.fillStyle = PALETTE.ink;
    context.beginPath();
    context.arc(x - 5, y - 130, 2, 0, Math.PI * 2);
    context.arc(x + 9, y - 130, 2, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.ink;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(x + 2, y - 122, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
  }

  /** Raka, the grandson: batik shirt, dark trousers, walking bob while he moves. */
  function drawRaka(x, y, facing, walking, t) {
    const bob = walking ? Math.sin(t * 14) * 3 : 0;
    const legSwing = walking ? Math.sin(t * 14) * 8 : 0;
    // Legs.
    context.strokeStyle = PALETTE.pants;
    context.lineWidth = 12;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x - 6, y - 52 + bob);
    context.lineTo(x - 10 + legSwing, y);
    context.stroke();
    context.beginPath();
    context.moveTo(x + 6, y - 52 + bob);
    context.lineTo(x + 10 - legSwing, y);
    context.stroke();
    // Batik shirt with a sash.
    context.fillStyle = PALETTE.shirt;
    context.beginPath();
    context.moveTo(x - 20, y - 52 + bob);
    context.quadraticCurveTo(x - 24, y - 104 + bob, x - 12, y - 110 + bob);
    context.lineTo(x + 12, y - 110 + bob);
    context.quadraticCurveTo(x + 24, y - 104 + bob, x + 20, y - 52 + bob);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.gold;
    context.fillRect(x - 20, y - 66 + bob, 40, 5);
    // Arms.
    context.strokeStyle = PALETTE.skinYoung;
    context.lineWidth = 10;
    context.beginPath();
    context.moveTo(x - 16, y - 100 + bob);
    context.lineTo(x - 24, y - 62 + bob - legSwing * 0.4);
    context.stroke();
    context.beginPath();
    context.moveTo(x + 16, y - 100 + bob);
    context.lineTo(x + 24, y - 62 + bob + legSwing * 0.4);
    context.stroke();
    // Head and hair.
    context.fillStyle = PALETTE.skinYoung;
    context.beginPath();
    context.arc(x, y - 126 + bob, 17, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#241a12';
    context.beginPath();
    context.arc(x, y - 130 + bob, 17, Math.PI, Math.PI * 2);
    context.fill();
    context.fillRect(x - 17, y - 132 + bob, 34, 6);
    // Eyes, looking where he walks.
    context.fillStyle = PALETTE.ink;
    context.beginPath();
    context.arc(x + facing * 5 - 4, y - 126 + bob, 1.8, 0, Math.PI * 2);
    context.arc(x + facing * 5 + 5, y - 126 + bob, 1.8, 0, Math.PI * 2);
    context.fill();
  }

  // ---- props ----

  function drawLantern(x, y, lit) {
    context.strokeStyle = PALETTE.woodDark;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x, y - 26);
    context.lineTo(x, y - 8);
    context.stroke();
    if (lit) {
      context.fillStyle = 'rgba(255, 217, 138, 0.35)';
      context.beginPath();
      context.arc(x, y + 14, 44, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = '#2b1d12';
    context.fillRect(x - 16, y - 8, 32, 6);
    context.fillStyle = lit ? PALETTE.glow : '#8a7a5a';
    context.beginPath();
    context.moveTo(x - 13, y - 2);
    context.lineTo(x + 13, y - 2);
    context.lineTo(x + 10, y + 30);
    context.lineTo(x - 10, y + 30);
    context.closePath();
    context.fill();
    context.fillStyle = '#2b1d12';
    context.fillRect(x - 16, y + 30, 32, 5);
    if (lit) {
      context.fillStyle = '#fff3c4';
      context.beginPath();
      context.arc(x, y + 14, 6, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawCat(x, y, fed) {
    context.fillStyle = '#c96f2e';
    context.beginPath();
    context.ellipse(x, y - 18, 26, 18, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x + 26, y - 34, 13, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(x + 16, y - 44);
    context.lineTo(x + 20, y - 56);
    context.lineTo(x + 26, y - 44);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(x + 28, y - 46);
    context.lineTo(x + 33, y - 57);
    context.lineTo(x + 38, y - 45);
    context.closePath();
    context.fill();
    context.strokeStyle = '#c96f2e';
    context.lineWidth = 7;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x - 24, y - 14);
    context.quadraticCurveTo(x - 40, y - 30, x - 30, y - 44);
    context.stroke();
    context.fillStyle = PALETTE.ink;
    context.beginPath();
    context.arc(x + 30, y - 36, 1.8, 0, Math.PI * 2);
    context.fill();
    if (fed) {
      context.fillStyle = PALETTE.gold;
      context.font = font(16, false);
      context.textAlign = 'left';
      context.fillText('~', x + 34, y - 52);
    }
  }

  // ---- the three rooms ----

  function drawBeranda(state, t) {
    drawSunsetSky();
    // Warung: tiled roof, teak walls, bamboo pillars, open front.
    context.fillStyle = PALETTE.roof;
    context.beginPath();
    context.moveTo(90, 210);
    context.lineTo(640, 110);
    context.lineTo(1190, 210);
    context.lineTo(1150, 210);
    context.lineTo(640, 150);
    context.lineTo(130, 210);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.roofDark;
    for (let i = 0; i < 12; i += 1) context.fillRect(150 + i * 88, 196, 8, 14);
    context.fillStyle = PALETTE.wood;
    context.fillRect(130, 210, 1020, 150);
    context.fillStyle = PALETTE.woodLight;
    for (let i = 0; i < 9; i += 1) context.fillRect(150 + i * 112, 210, 6, 150);
    // Open doorway, warm inside.
    context.fillStyle = '#3a2415';
    context.fillRect(620, 240, 130, 120);
    context.fillStyle = PALETTE.glow;
    context.beginPath();
    context.arc(685, 300, 12, 0, Math.PI * 2);
    context.fill();
    // Bamboo pillars and the raised floor.
    context.fillStyle = PALETTE.bamboo;
    context.fillRect(130, 210, 18, 300);
    context.fillRect(1132, 210, 18, 300);
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(110, 360, 1060, 22);
    context.fillRect(110, 466, 1060, 20);
    // Signboard.
    context.fillStyle = PALETTE.paper;
    context.fillRect(430, 168, 420, 40);
    context.strokeStyle = PALETTE.woodDark;
    context.lineWidth = 3;
    context.strokeRect(430, 168, 420, 40);
    text('WARUNG SENJA · MBAH SARI', 640, 196, 24, PALETTE.ink, 'center', true);
    // Hanging lantern (hotspot) — once Raka carries it, the hook hangs empty.
    if (!state.inventory.has('lentera')) drawLantern(605, 250, true);
    else {
      context.strokeStyle = PALETTE.woodDark;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(605, 246, 7, 0, Math.PI * 2);
      context.stroke();
    }
    // Mbah Sari on her bench.
    drawMbahSari(225, GROUND_Y);
    // Etalase: glass cabinet with kendi, batik cloth, jars.
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(800, 320, 190, 190);
    context.fillStyle = 'rgba(180, 220, 235, 0.35)';
    context.fillRect(812, 332, 166, 120);
    context.strokeStyle = PALETTE.woodLight;
    context.lineWidth = 4;
    context.strokeRect(812, 332, 166, 120);
    context.fillStyle = '#b98a4a';
    context.beginPath();
    context.ellipse(850, 430, 16, 22, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.kebaya;
    context.fillRect(890, 400, 40, 44);
    context.fillStyle = PALETTE.gold;
    context.beginPath();
    context.arc(950, 420, 14, 0, Math.PI * 2);
    context.fill();
    // Papan pengumuman.
    context.fillStyle = PALETTE.wood;
    context.fillRect(1050, 190, 160, 150);
    context.strokeStyle = PALETTE.woodDark;
    context.lineWidth = 4;
    context.strokeRect(1050, 190, 160, 150);
    context.fillStyle = PALETTE.paper;
    context.fillRect(1062, 202, 136, 104);
    text('PENGUMUMAN', 1130, 226, 15, PALETTE.ink, 'center', true);
    text('Keris Senja', 1130, 250, 14, PALETTE.ink, 'center');
    text('HILANG!', 1130, 272, 14, PALETTE.danger, 'center', true);
    text('Lapor ke', 1130, 292, 12, PALETTE.ink, 'center');
    // A basket of cassava by the door.
    context.fillStyle = '#8a6a3a';
    context.beginPath();
    context.ellipse(700, 500, 26, 12, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#d9b878';
    context.beginPath();
    context.ellipse(700, 492, 20, 8, 0, 0, Math.PI * 2);
    context.fill();
  }

  function drawDapur(state, t) {
    drawSunsetSky();
    // Kitchen yard fence and clothesline.
    context.fillStyle = PALETTE.wood;
    context.fillRect(0, 380, FIELD.width, 10);
    for (let i = 0; i < 16; i += 1) context.fillRect(20 + i * 80, 380, 8, 86);
    context.strokeStyle = '#4a3421';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(60, 150);
    context.quadraticCurveTo(400, 180, 760, 150);
    context.stroke();
    context.fillStyle = '#e8dcc0';
    context.fillRect(180, 158, 60, 44);
    context.fillStyle = PALETTE.kebaya;
    context.fillRect(300, 162, 56, 40);
    context.fillStyle = PALETTE.shirt;
    context.fillRect(420, 160, 58, 42);
    // Tungku: clay stove with a cooking pot and fire.
    context.fillStyle = '#6b4a33';
    context.beginPath();
    context.moveTo(150, 510);
    context.lineTo(170, 420);
    context.lineTo(320, 420);
    context.lineTo(340, 510);
    context.closePath();
    context.fill();
    context.fillStyle = '#241a12';
    context.beginPath();
    context.ellipse(245, 420, 52, 12, 0, 0, Math.PI * 2);
    context.fill();
    const flame = 10 + Math.sin(t * 9) * 4;
    context.fillStyle = '#e86a2a';
    context.beginPath();
    context.moveTo(220, 420);
    context.quadraticCurveTo(235, 400 - flame, 245, 396 - flame);
    context.quadraticCurveTo(255, 400 - flame, 270, 420);
    context.closePath();
    context.fill();
    context.fillStyle = '#3a3a3a';
    context.beginPath();
    context.ellipse(245, 400, 44, 10, 0, 0, Math.PI * 2);
    context.fill();
    // Sumur tua: stone well with a little roof, bucket and rope.
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(830, 250, 12, 130);
    context.fillRect(1018, 250, 12, 130);
    context.fillStyle = PALETTE.roof;
    context.beginPath();
    context.moveTo(800, 262);
    context.lineTo(930, 200);
    context.lineTo(1060, 262);
    context.closePath();
    context.fill();
    context.fillStyle = '#8a8a86';
    context.beginPath();
    context.ellipse(930, 470, 105, 42, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#6f6f6b';
    context.beginPath();
    context.ellipse(930, 452, 92, 30, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = state.flags.wellLit ? '#2a4a6b' : '#0c0a12';
    context.beginPath();
    context.ellipse(930, 452, 74, 22, 0, 0, Math.PI * 2);
    context.fill();
    if (state.flags.wellLit) {
      context.fillStyle = 'rgba(255, 217, 138, 0.5)';
      context.beginPath();
      context.ellipse(930, 452, 74, 22, 0, 0, Math.PI * 2);
      context.fill();
      if (!state.inventory.has('kunci')) {
        context.fillStyle = PALETTE.gold;
        context.beginPath();
        context.arc(930, 448, 7, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = '#fff3c4';
        context.beginPath();
        context.arc(930, 448, 3, 0, Math.PI * 2);
        context.fill();
      }
    }
    // Rope and bucket.
    context.strokeStyle = '#c9b078';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(930, 212);
    context.lineTo(930, 400);
    context.stroke();
    context.fillStyle = '#7a5a34';
    context.fillRect(912, 400, 36, 22);
    // Kucing by the well.
    drawCat(540, GROUND_Y, state.flags.catFed);
    // Tempayan: big water jar.
    context.fillStyle = '#a86a3a';
    context.beginPath();
    context.moveTo(1100, 380);
    context.quadraticCurveTo(1080, 430, 1095, 470);
    context.quadraticCurveTo(1105, 500, 1130, 510);
    context.quadraticCurveTo(1160, 510, 1170, 470);
    context.quadraticCurveTo(1185, 430, 1160, 380);
    context.closePath();
    context.fill();
    context.fillStyle = '#8a5428';
    context.fillRect(1098, 372, 66, 12);
    context.fillStyle = '#2a4a6b';
    context.beginPath();
    context.ellipse(1131, 376, 26, 6, 0, 0, Math.PI * 2);
    context.fill();
    // Banana leaves framing the yard.
    context.fillStyle = PALETTE.leaf;
    context.beginPath();
    context.moveTo(0, 120);
    context.quadraticCurveTo(90, 200, 40, 320);
    context.quadraticCurveTo(10, 220, 0, 180);
    context.closePath();
    context.fill();
  }

  function drawGudang(state, t) {
    // Interior: dark wooden walls, candle glow, moonlight through the window.
    const g = context.createLinearGradient(0, LAYOUT.scene.y, 0, LAYOUT.scene.y + LAYOUT.scene.height);
    g.addColorStop(0, '#241a16');
    g.addColorStop(1, '#3a2418');
    context.fillStyle = g;
    context.fillRect(0, LAYOUT.scene.y, FIELD.width, LAYOUT.scene.height);
    context.fillStyle = '#4a3220';
    for (let i = 0; i < 10; i += 1) context.fillRect(60 + i * 128, LAYOUT.scene.y, 8, LAYOUT.scene.height);
    context.fillStyle = '#2a1c12';
    context.fillRect(0, 466, FIELD.width, LAYOUT.scene.y + LAYOUT.scene.height - 466);
    // Moon window.
    context.fillStyle = '#1c1420';
    context.fillRect(1120, 120, 120, 150);
    context.strokeStyle = PALETTE.woodLight;
    context.lineWidth = 6;
    context.strokeRect(1120, 120, 120, 150);
    context.beginPath();
    context.moveTo(1180, 120);
    context.lineTo(1180, 270);
    context.moveTo(1120, 195);
    context.lineTo(1240, 195);
    context.stroke();
    context.fillStyle = PALETTE.moon;
    context.beginPath();
    context.arc(1180, 168, 30, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(244, 234, 210, 0.18)';
    context.beginPath();
    context.moveTo(1120, 270);
    context.lineTo(1240, 270);
    context.lineTo(1140, 470);
    context.lineTo(1020, 470);
    context.closePath();
    context.fill();
    // Lukisan batik in a gold frame.
    context.fillStyle = '#c9a227';
    context.fillRect(560, 130, 200, 170);
    context.fillStyle = '#f2e3c2';
    context.fillRect(572, 142, 176, 146);
    // Batik motif panel: mega mendung scallops, parang diagonals, kawung flowers.
    context.strokeStyle = '#8e2f4a';
    context.lineWidth = 4;
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        context.beginPath();
        context.arc(606 + c * 56, 172 + r * 56, 20, Math.PI, 0);
        context.stroke();
      }
    }
    context.strokeStyle = '#2f6b7a';
    for (let i = 0; i < 5; i += 1) {
      context.beginPath();
      context.moveTo(580 + i * 36, 288);
      context.lineTo(616 + i * 36, 238);
      context.stroke();
    }
    context.fillStyle = '#4a3a6e';
    for (const [fx, fy] of [[700, 170], [640, 250], [720, 250]]) {
      for (let p = 0; p < 4; p += 1) {
        context.beginPath();
        context.ellipse(fx + Math.cos(p * Math.PI / 2) * 8, fy + Math.sin(p * Math.PI / 2) * 8, 7, 4, p * Math.PI / 2, 0, Math.PI * 2);
        context.fill();
      }
    }
    text('LUKISAN BATIK', 660, 318, 13, PALETTE.muted, 'center');
    // Peti: teak chest with iron bands.
    context.fillStyle = PALETTE.wood;
    context.fillRect(180, 380, 220, 130);
    context.beginPath();
    context.ellipse(290, 380, 110, 34, 0, Math.PI, 0);
    context.fill();
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(180, 380, 220, 16);
    context.fillStyle = '#3a3a3a';
    context.fillRect(200, 380, 14, 130);
    context.fillRect(366, 380, 14, 130);
    if (state.flags.chestOpen) {
      context.fillStyle = '#120c08';
      context.fillRect(196, 396, 188, 40);
      context.fillStyle = PALETTE.paper;
      context.fillRect(250, 402, 80, 30);
      context.strokeStyle = PALETTE.ink;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(258, 412);
      context.lineTo(322, 412);
      context.moveTo(258, 420);
      context.lineTo(312, 420);
      context.stroke();
      // Lid swung open.
      context.fillStyle = PALETTE.woodLight;
      context.save();
      context.translate(180, 380);
      context.rotate(-0.7);
      context.fillRect(0, -34, 220, 34);
      context.restore();
    } else {
      context.fillStyle = '#d9b13a';
      context.beginPath();
      context.arc(290, 430, 12, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = PALETTE.ink;
      context.beginPath();
      context.arc(290, 430, 5, 0, Math.PI * 2);
      context.fill();
    }
    // Rak pusaka: glass cabinet on the wall.
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(880, 240, 200, 270);
    context.fillStyle = 'rgba(180, 220, 235, 0.28)';
    context.fillRect(894, 254, 172, 200);
    context.strokeStyle = PALETTE.woodLight;
    context.lineWidth = 4;
    context.strokeRect(894, 254, 172, 200);
    context.fillStyle = PALETTE.wood;
    context.fillRect(894, 352, 172, 8);
    if (state.flags.rackOpen && !state.inventory.has('keris')) {
      // The keris, glowing on red velvet.
      context.fillStyle = '#7e1e2e';
      context.fillRect(910, 300, 140, 44);
      context.fillStyle = 'rgba(255, 217, 138, 0.4)';
      context.beginPath();
      context.ellipse(980, 322, 70, 30, 0, 0, Math.PI * 2);
      context.fill();
      drawKerisIcon(980, 322, 1);
    } else if (!state.flags.rackOpen) {
      context.fillStyle = '#d9b13a';
      context.beginPath();
      context.arc(980, 470, 10, 0, Math.PI * 2);
      context.fill();
      text('TERKUNCI', 980, 500, 13, PALETTE.muted, 'center');
    }
    // Cobwebs in the corners, dust in the moonlight.
    context.strokeStyle = 'rgba(220, 210, 190, 0.35)';
    context.lineWidth = 1;
    for (const [cx, cy] of [[40, 80], [1240, 80]]) {
      for (let i = 0; i < 4; i += 1) {
        context.beginPath();
        context.moveTo(cx, cy);
        context.lineTo(cx + (cx < 640 ? 60 - i * 12 : -60 + i * 12), cy + 40 + i * 8);
        context.stroke();
      }
    }
    // A candle on a stool, flickering.
    const flicker = 8 + Math.sin(t * 11) * 2;
    context.fillStyle = '#5d3719';
    context.fillRect(440, 470, 60, 40);
    context.fillStyle = '#f2e3c2';
    context.fillRect(466, 430, 8, 40);
    context.fillStyle = '#f2a65e';
    context.beginPath();
    context.ellipse(470, 424 - flicker * 0.3, 5, 7 + flicker * 0.3, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(255, 217, 138, 0.25)';
    context.beginPath();
    context.arc(470, 424, 34, 0, Math.PI * 2);
    context.fill();
  }

  /** The wavy keris blade, drawn at (x, y) with a scale. */
  function drawKerisIcon(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.fillStyle = '#c9c9c9';
    context.beginPath();
    context.moveTo(-34, -3);
    context.quadraticCurveTo(-18, -10, -6, -3);
    context.quadraticCurveTo(6, 4, 18, -3);
    context.quadraticCurveTo(30, -8, 40, 0);
    context.quadraticCurveTo(30, 8, 18, 3);
    context.quadraticCurveTo(6, -4, -6, 3);
    context.quadraticCurveTo(-18, 10, -34, 3);
    context.closePath();
    context.fill();
    context.strokeStyle = '#6b5a34';
    context.lineWidth = 1.5;
    context.stroke();
    context.fillStyle = '#8e6b2f';
    context.fillRect(-44, -6, 12, 12);
    context.fillStyle = '#6b4a2f';
    context.fillRect(-48, -3, 6, 6);
    context.restore();
  }

  // ---- inventory icons ----

  function drawItemIcon(kind, x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    if (kind === 'lentera') {
      context.fillStyle = '#2b1d12';
      context.fillRect(-10, -16, 20, 4);
      context.fillStyle = PALETTE.glow;
      context.beginPath();
      context.moveTo(-8, -12);
      context.lineTo(8, -12);
      context.lineTo(6, 12);
      context.lineTo(-6, 12);
      context.closePath();
      context.fill();
      context.fillStyle = '#2b1d12';
      context.fillRect(-10, 12, 20, 4);
    } else if (kind === 'kunci') {
      context.strokeStyle = '#d9b13a';
      context.lineWidth = 5;
      context.beginPath();
      context.arc(-8, -6, 8, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(0, -6);
      context.lineTo(16, -6);
      context.stroke();
      context.beginPath();
      context.moveTo(12, -6);
      context.lineTo(12, 2);
      context.moveTo(16, -6);
      context.lineTo(16, 4);
      context.stroke();
    } else if (kind === 'surat') {
      context.fillStyle = PALETTE.paper;
      context.fillRect(-14, -10, 28, 20);
      context.strokeStyle = PALETTE.ink;
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(-14, -10);
      context.lineTo(0, 2);
      context.lineTo(14, -10);
      context.stroke();
      context.fillStyle = '#8e2f4a';
      context.beginPath();
      context.arc(0, 2, 3, 0, Math.PI * 2);
      context.fill();
    } else if (kind === 'kendi') {
      context.fillStyle = '#a86a3a';
      context.beginPath();
      context.moveTo(-6, -14);
      context.quadraticCurveTo(-14, 0, -8, 12);
      context.lineTo(8, 12);
      context.quadraticCurveTo(14, 0, 6, -14);
      context.closePath();
      context.fill();
      context.fillStyle = '#8a5428';
      context.fillRect(-7, -18, 14, 5);
    } else if (kind === 'keris') {
      drawKerisIcon(0, 0, 0.5);
    }
    context.restore();
  }

  // ---- hotspot labels, cursor verb, chrome ----

  function drawHotspotLabels(state) {
    for (const h of hotspotsIn(state.room)) {
      const cx = h.x + h.w / 2;
      const top = h.y;
      context.font = font(15, false);
      const w = context.measureText(h.label).width + 24;
      const lx = Math.max(8, Math.min(FIELD.width - w - 8, cx - w / 2));
      const ly = Math.max(LAYOUT.scene.y + 6, top - 30);
      pill(lx, ly, w, 24, 'rgba(28, 20, 32, 0.85)', PALETTE.gold);
      text(h.label, lx + w / 2, ly + 17, 15, PALETTE.hotspot, 'center');
      // A small gold diamond marking the spot itself.
      context.fillStyle = PALETTE.gold;
      context.beginPath();
      context.moveTo(cx, top + 2);
      context.lineTo(cx + 5, top + 8);
      context.lineTo(cx, top + 14);
      context.lineTo(cx - 5, top + 8);
      context.closePath();
      context.fill();
    }
  }

  function drawTopBar(state) {
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, 0, FIELD.width, LAYOUT.topBar.height);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, LAYOUT.topBar.height - 2, FIELD.width, 2);
    text('KAMPUNG SENJA', 20, 33, 24, PALETTE.gold, 'left', true);
    text('The Missing Heirloom', 218, 33, 16, PALETTE.muted, 'left', true);
    for (const tab of roomTabs()) {
      const active = tab.id === state.room;
      pill(tab.x, tab.y, tab.w, tab.h, active ? PALETTE.wood : 'rgba(255,255,255,0.06)', active ? PALETTE.gold : '#555');
      const room = ROOMS.find((r) => r.id === tab.id);
      text(room.tab, tab.x + tab.w / 2, tab.y + 24, 15, active ? PALETTE.text : PALETTE.muted, 'center');
    }
    const done = state.solved.size;
    pill(1050, 8, 210, 36, 'rgba(255,255,255,0.06)', PALETTE.panelEdge);
    text(`Teka-teki ${done}/9`, 1155, 32, 16, PALETTE.text, 'center', true);
  }

  function drawDialogueBar(state) {
    const bar = LAYOUT.dialogue;
    context.fillStyle = '#1a1216';
    context.fillRect(0, bar.y, FIELD.width, bar.height);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, bar.y, FIELD.width, 2);
    const d = state.dialogue;
    context.font = font(16, true);
    text(d.speaker, 24, bar.y + 26, 16, PALETTE.gold, 'left', true);
    context.font = font(20, false);
    const lines = wrapText(context, d.text, FIELD.width - 48);
    lines.slice(0, 2).forEach((line, i) => {
      text(line, 24, bar.y + 54 + i * 26, 20, PALETTE.text, 'left');
    });
    if (state.flags.endingChoice) {
      text('Pilih akhirmu:', 700, bar.y + 32, 15, PALETTE.muted, 'left');
      for (const b of endingButtons()) {
        const label = b.id === 'kembali' ? 'Kembalikan ke Mbah Sari' : 'Serahkan untuk Kampung';
        pill(b.x, b.y, b.w, b.h, PALETTE.wood, PALETTE.gold);
        text(label, b.x + b.w / 2, b.y + 23, 15, PALETTE.text, 'center');
      }
    }
  }

  function drawInventoryStrip(state) {
    const bar = LAYOUT.inventory;
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, bar.y, FIELD.width, bar.height);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, bar.y, FIELD.width, 2);
    text('TAS RAKA', 24, bar.y + 46, 17, PALETTE.gold, 'left', true);
    const ids = state.inventory.list();
    const slots = inventorySlots(ids);
    for (const slot of slots) {
      const selected = state.selectedItem === slot.id;
      pill(slot.x, slot.y, slot.w, slot.h, selected ? '#4a3220' : 'rgba(255,255,255,0.05)', selected ? PALETTE.gold : PALETTE.panelEdge);
      drawItemIcon(ITEMS[slot.id].icon, slot.x + 28, slot.y + 30, 1.1);
      text(ITEMS[slot.id].name, slot.x + 52, slot.y + 26, 16, PALETTE.text, 'left');
      text(selected ? 'dipilih!' : 'klik: pakai', slot.x + 52, slot.y + 46, 12, PALETTE.muted, 'left');
    }
    if (ids.length === 0) {
      context.font = font(15, false);
      context.fillStyle = PALETTE.muted;
      context.textAlign = 'left';
      context.fillText('Tas masih kosong — bicara dengan Mbah Sari dulu.', 180, bar.y + 46);
    }
    if (ids.length > 0 && ids.length < 5) {
      const x = 180 + ids.length * 150;
      context.setLineDash([5, 5]);
      context.strokeStyle = '#555';
      context.lineWidth = 1.5;
      context.strokeRect(x, bar.y + 10, 140, 60);
      context.setLineDash([]);
      text('slot kosong', x + 70, bar.y + 46, 13, PALETTE.muted, 'center');
    }
  }

  function drawFooter(state) {
    const bar = LAYOUT.footer;
    context.fillStyle = '#160f13';
    context.fillRect(0, bar.y, FIELD.width, bar.height);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, bar.y, FIELD.width, 2);
    text(objective(state), 24, bar.y + 30, 16, PALETTE.text, 'left');
    text('Klik hotspot untuk berjalan & memakai · 1/2/3 ganti ruangan · Esc batal', 24, bar.y + 56, 13, PALETTE.muted, 'left');
    text('KAMPUNG SENJA · 3 ruangan · 12 hotspot · 9 teka-teki · 2 akhir', FIELD.width - 24, bar.y + 30, 13, PALETTE.muted, 'right');
    text('Semua gambar dilukis di kanvas — tanpa aset luar.', FIELD.width - 24, bar.y + 56, 13, PALETTE.muted, 'right');
  }

  function drawMotifOverlay(state) {
    context.fillStyle = 'rgba(12, 8, 14, 0.82)';
    context.fillRect(0, LAYOUT.scene.y, FIELD.width, LAYOUT.scene.height);
    text('LUKISAN BATIK — TEKAN MOTIF BERURUTAN', 640, 200, 26, PALETTE.gold, 'center', true);
    text('Surat wasiat: Mega Mendung dulu, lalu Parang, lalu Kawung.', 640, 232, 18, PALETTE.text, 'center');
    for (const tile of motifTiles()) {
      const motif = MOTIFS[tile.id];
      const pressed = MOTIF_ORDER.indexOf(tile.id) < state.flags.motifStep;
      pill(tile.x, tile.y, tile.w, tile.h, pressed ? '#4a3220' : '#241a20', pressed ? PALETTE.gold : PALETTE.panelEdge);
      context.strokeStyle = pressed ? PALETTE.gold : '#8e2f4a';
      context.lineWidth = 3;
      if (tile.id === 'mega') {
        for (let i = 0; i < 3; i += 1) {
          context.beginPath();
          context.arc(tile.x + 30 + i * 45, tile.y + 62, 18, Math.PI, 0);
          context.stroke();
        }
      } else if (tile.id === 'parang') {
        for (let i = 0; i < 4; i += 1) {
          context.beginPath();
          context.moveTo(tile.x + 16 + i * 32, tile.y + 96);
          context.lineTo(tile.x + 48 + i * 32, tile.y + 40);
          context.stroke();
        }
      } else {
        for (let p = 0; p < 4; p += 1) {
          context.beginPath();
          context.ellipse(tile.x + 75 + Math.cos(p * Math.PI / 2) * 14, tile.y + 66 + Math.sin(p * Math.PI / 2) * 14, 12, 7, p * Math.PI / 2, 0, Math.PI * 2);
          context.fill();
        }
      }
      text(motif.name, tile.x + tile.w / 2, tile.y + 116, 16, PALETTE.text, 'center', true);
    }
    text('Klik di luar untuk menutup.', 640, 420, 14, PALETTE.muted, 'center');
  }

  function drawCursorVerb(state) {
    const h = state.hover;
    const m = state.mouse;
    if (!h || m.x < 0) return;
    const label = h.kind === 'hotspot' ? `${h.verb} · ${h.label}` : h.verb;
    context.font = font(15, false);
    const w = context.measureText(label).width + 22;
    const x = Math.max(8, Math.min(FIELD.width - w - 8, m.x + 14));
    const y = Math.max(LAYOUT.scene.y + 6, Math.min(560, m.y - 30));
    pill(x, y, w, 24, 'rgba(28, 20, 32, 0.92)', PALETTE.gold);
    text(label, x + w / 2, y + 17, 15, PALETTE.hotspot, 'center');
  }

  function drawEnding(state) {
    const ending = ENDINGS[state.flags.ending];
    context.fillStyle = 'rgba(12, 8, 14, 0.88)';
    context.fillRect(0, LAYOUT.scene.y, FIELD.width, LAYOUT.scene.height);
    context.fillStyle = PALETTE.glow;
    context.beginPath();
    context.arc(640, 215, 48, 0, Math.PI * 2);
    context.fill();
    drawKerisIcon(640, 215, 2.0);
    text(ending.title, 640, 330, 44, PALETTE.gold, 'center', true);
    context.font = font(20, false);
    const lines = wrapText(context, ending.text, 860);
    lines.forEach((line, i) => text(line, 640, 372 + i * 28, 20, PALETTE.text, 'center'));
    text(`Teka-teki selesai: ${state.solved.size}/9 · Langkah: ${state.moves} · Kampung Senja berterima kasih padamu.`, 640, 372 + lines.length * 28 + 18, 16, PALETTE.muted, 'center');
    text('Klik di mana saja untuk bermain lagi.', 640, 372 + lines.length * 28 + 48, 16, PALETTE.gold, 'center');
  }

  /** Paint one frame: top bar, the room, dialogue, inventory, footer, overlays. */
  function draw(state, screen, t) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawTopBar(state);
    if (state.room === 'beranda') drawBeranda(state, t);
    else if (state.room === 'dapur') drawDapur(state, t);
    else drawGudang(state, t);
    drawRaka(state.player.x, GROUND_Y, state.player.facing, state.player.walking, t);
    drawHotspotLabels(state);
    if (state.motifMode) drawMotifOverlay(state);
    if (state.flags.ending) drawEnding(state);
    drawDialogueBar(state);
    drawInventoryStrip(state);
    drawFooter(state);
    drawCursorVerb(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
