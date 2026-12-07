// The world: three rooms of Kampung Senja, their twelve hotspots, Raka's walk-to, and the
// story flags every puzzle reads. No drawing and no browser in it: the renderer paints what
// is here, the input layer asks what a click means, and puzzles.js decides what it solves.
// Coordinates are scene coordinates inside the 1280x800 field (scene band y 52..560).
import { FIELD, GROUND_Y, PUZZLE_COUNT, WALK_SPEED } from './config.js';
import { ITEM_KENDI, ITEM_KERIS, ITEM_KUNCI, ITEM_LENTERA, ITEM_SURAT, createInventory } from './inventory.js';
import { solvePuzzle } from './puzzles.js';

export const ROOM_BERANDA = 'beranda';
export const ROOM_DAPUR = 'dapur';
export const ROOM_GUDANG = 'gudang';

export const ROOMS = [
  { id: ROOM_BERANDA, name: 'Beranda Warung', tab: '1 · Beranda' },
  { id: ROOM_DAPUR, name: 'Dapur & Sumur', tab: '2 · Dapur' },
  { id: ROOM_GUDANG, name: 'Gudang Pusaka', tab: '3 · Gudang' },
];

/**
 * One hotspot: where it is drawn, what it is called, and which verb it answers with right
 * now. `verb` is a function of the world so the same spot can say Lihat, Ambil, Bicara or
 * Pakai as the story moves. `walkX` is where Raka stops when he walks to it.
 */
export const HOTSPOTS = {
  // --- Beranda Warung Senja ---
  mbah: {
    id: 'mbah', room: ROOM_BERANDA, label: 'Mbah Sari', x: 150, y: 300, w: 150, h: 210, walkX: 330,
    verb: (w) => (w.inventory.has(ITEM_KERIS) ? 'Serahkan' : 'Bicara'),
  },
  lentera: {
    id: 'lentera', room: ROOM_BERANDA, label: 'Lentera', x: 560, y: 130, w: 90, h: 110, walkX: 605,
    verb: (w) => (w.flags.heardStory && !w.inventory.has(ITEM_LENTERA) ? 'Ambil' : 'Lihat'),
  },
  etalase: {
    id: 'etalase', room: ROOM_BERANDA, label: 'Etalase', x: 800, y: 300, w: 190, h: 210, walkX: 895,
    verb: (w) => (w.inventory.has(ITEM_KENDI) ? 'Lihat' : 'Ambil Kendi'),
  },
  papan: {
    id: 'papan', room: ROOM_BERANDA, label: 'Papan Pengumuman', x: 1050, y: 190, w: 160, h: 150, walkX: 1130,
    verb: () => 'Baca',
  },
  // --- Dapur & Sumur ---
  sumur: {
    id: 'sumur', room: ROOM_DAPUR, label: 'Sumur Tua', x: 820, y: 250, w: 220, h: 260, walkX: 930,
    verb: (w) => {
      if (!w.flags.wellLit) return w.inventory.has(ITEM_LENTERA) ? 'Terangi' : 'Lihat';
      if (!w.inventory.has(ITEM_KUNCI)) return 'Ambil Kunci';
      return 'Lihat';
    },
  },
  tungku: {
    id: 'tungku', room: ROOM_DAPUR, label: 'Tungku', x: 150, y: 340, w: 190, h: 170, walkX: 245,
    verb: () => 'Lihat',
  },
  kucing: {
    id: 'kucing', room: ROOM_DAPUR, label: 'Kucing', x: 480, y: 420, w: 120, h: 90, walkX: 540,
    verb: (w) => (w.flags.catFed ? 'Bicara' : 'Beri Kendi'),
  },
  tempayan: {
    id: 'tempayan', room: ROOM_DAPUR, label: 'Tempayan', x: 1080, y: 360, w: 130, h: 150, walkX: 1145,
    verb: () => 'Lihat',
  },
  // --- Gudang Pusaka ---
  peti: {
    id: 'peti', room: ROOM_GUDANG, label: 'Peti Terkunci', x: 180, y: 360, w: 220, h: 150, walkX: 290,
    verb: (w) => {
      if (!w.flags.chestOpen) return w.inventory.has(ITEM_KUNCI) ? 'Buka' : 'Lihat';
      if (!w.inventory.has(ITEM_SURAT)) return 'Ambil Surat';
      return 'Lihat';
    },
  },
  lukisan: {
    id: 'lukisan', room: ROOM_GUDANG, label: 'Lukisan Batik', x: 560, y: 130, w: 200, h: 170, walkX: 660,
    verb: (w) => (w.flags.letterRead && !w.flags.motifDone ? 'Cocokkan Motif' : 'Lihat'),
  },
  rak: {
    id: 'rak', room: ROOM_GUDANG, label: 'Rak Pusaka', x: 880, y: 240, w: 200, h: 270, walkX: 980,
    verb: (w) => {
      if (!w.flags.motifDone) return 'Lihat';
      if (!w.flags.rackOpen) return 'Buka Rak';
      if (!w.inventory.has(ITEM_KERIS)) return 'Ambil Keris';
      return 'Lihat';
    },
  },
  jendela: {
    id: 'jendela', room: ROOM_GUDANG, label: 'Jendela Bulan', x: 1120, y: 120, w: 120, h: 150, walkX: 1180,
    verb: () => 'Lihat',
  },
};

export const HOTSPOT_LIST = Object.values(HOTSPOTS);

export function hotspotsIn(room) {
  return HOTSPOT_LIST.filter((h) => h.room === room);
}

export function hotspotAt(room, x, y) {
  for (const h of HOTSPOT_LIST) {
    if (h.room !== room) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function createWorld(random) {
  const inventory = createInventory();
  const flags = {
    heardStory: false,
    wellLit: false,
    chestOpen: false,
    letterRead: false,
    motifStep: 0,
    motifDone: false,
    rackOpen: false,
    catFed: false,
    tungkuLit: false,
    endingChoice: false,
    ending: null,
  };
  const solved = new Set();
  const state = {
    room: ROOM_BERANDA,
    player: { x: 640, targetX: 640, walking: false, facing: 1 },
    flags,
    solved,
    inventory,
    dialogue: { speaker: 'Raka', text: 'Senja di kampung halaman. Warung Mbah Sari masih seperti dulu — tapi ada yang hilang.' },
    selectedItem: null,
    hover: null,
    mouse: { x: -1, y: -1 },
    motifMode: false,
    moves: 0,
    startedAt: Date.now(),
  };

  function solvedCount() {
    return solved.size;
  }

  function markSolved(id) {
    solved.add(id);
  }

  /** Raka walks toward `x`; the action itself answers at once (see useHotspot). */
  function walkTo(x) {
    state.player.targetX = Math.max(60, Math.min(FIELD.width - 60, x));
    state.player.walking = true;
  }

  function step(dt) {
    const p = state.player;
    if (!p.walking) return;
    const dx = p.targetX - p.x;
    if (Math.abs(dx) < 4) {
      p.x = p.targetX;
      p.walking = false;
      return;
    }
    p.facing = dx > 0 ? 1 : -1;
    p.x += Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
  }

  /**
   * A click on a hotspot: walk there, and answer at once — the dialogue, the inventory and
   * the puzzle check all happen on the click, never after the walk finishes.
   */
  function useHotspot(hotspot, selectedItem) {
    walkTo(hotspot.walkX);
    state.moves += 1;
    state.selectedItem = null;
    return solvePuzzle(api, hotspot, selectedItem);
  }

  /** A click on an inventory item selects it (click again to put it back). */
  function selectItem(itemId) {
    state.selectedItem = state.selectedItem === itemId ? null : itemId;
    return state.selectedItem;
  }

  function switchRoom(room) {
    state.room = room;
    state.motifMode = false;
    state.selectedItem = null;
    state.player.x = room === ROOM_BERANDA ? 640 : room === ROOM_DAPUR ? 300 : 640;
    state.player.targetX = state.player.x;
    state.player.walking = false;
  }

  function reset() {
    inventory.remove(ITEM_LENTERA);
    inventory.remove(ITEM_KUNCI);
    inventory.remove(ITEM_SURAT);
    inventory.remove(ITEM_KENDI);
    inventory.remove(ITEM_KERIS);
    for (const key of Object.keys(flags)) flags[key] = key === 'motifStep' ? 0 : false;
    flags.ending = null;
    solved.clear();
    state.room = ROOM_BERANDA;
    state.player.x = 640;
    state.player.targetX = 640;
    state.player.walking = false;
    state.dialogue = { speaker: 'Raka', text: 'Senja di kampung halaman. Warung Mbah Sari masih seperti dulu — tapi ada yang hilang.' };
    state.selectedItem = null;
    state.motifMode = false;
    state.moves = 0;
  }

  const api = {
    state, flags, solved, inventory,
    solvedCount, markSolved, walkTo, step, useHotspot, selectItem, switchRoom, reset,
    puzzleTotal: PUZZLE_COUNT,
  };
  return api;
}

/** The ground Y the characters stand on. */
export { GROUND_Y };
