// Input: pointer and keyboard for a point-and-click game. Hovering a hotspot shows the verb
// the spot answers with (Lihat / Ambil / Bicara / Pakai) beside the cursor; a click walks
// Raka there and answers at once. Keys 1-3 switch rooms, Esc puts an item back.
import { FIELD, LAYOUT } from './config.js';
import { ITEMS } from './inventory.js';
import { HOTSPOTS, ROOMS, hotspotAt } from './world.js';
import { chooseEnding, pressMotif } from './puzzles.js';

export const ACTION_CONFIRM = 1;

/** Inventory slot rectangles, in field coordinates — shared with the renderer. */
export function inventorySlots(itemIds) {
  const slots = [];
  const y = LAYOUT.inventory.y + 10;
  for (let index = 0; index < itemIds.length; index += 1) {
    slots.push({ id: itemIds[index], x: 180 + index * 150, y, w: 140, h: 60 });
  }
  return slots;
}

/** Room tab rectangles in the top bar, in field coordinates. */
export function roomTabs() {
  return ROOMS.map((room, index) => ({ id: room.id, x: 380 + index * 190, y: 8, w: 180, h: 36 }));
}

/** The three motif tiles, drawn over the scene while the painting puzzle is open. */
export function motifTiles() {
  return ['mega', 'parang', 'kawung'].map((id, index) => ({
    id, x: 380 + index * 170, y: 240, w: 150, h: 130,
  }));
}

/** The two ending-choice buttons in the dialogue bar. */
export function endingButtons() {
  return [
    { id: 'kembali', x: 700, y: LAYOUT.dialogue.y + 44, w: 270, h: 34 },
    { id: 'kampung', x: 980, y: LAYOUT.dialogue.y + 44, w: 270, h: 34 },
  ];
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function createInput(canvas, world) {
  const state = world.state;
  let actions = 0;

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  function updateHover(point) {
    state.mouse = point;
    if (state.flags.ending) {
      state.hover = null;
      canvas.style.cursor = 'pointer';
      return;
    }
    if (state.flags.endingChoice) {
      const button = endingButtons().find((b) => inside(b, point.x, point.y));
      state.hover = button ? { kind: 'ending', id: button.id, verb: 'Pilih' } : null;
      canvas.style.cursor = button ? 'pointer' : 'default';
      return;
    }
    if (state.motifMode) {
      const tile = motifTiles().find((t) => inside(t, point.x, point.y));
      state.hover = tile ? { kind: 'motif', id: tile.id, verb: 'Tekan Motif' } : null;
      canvas.style.cursor = tile ? 'pointer' : 'default';
      return;
    }
    const slots = inventorySlots(state.inventory.list());
    const slot = slots.find((s) => inside(s, point.x, point.y));
    if (slot) {
      state.hover = { kind: 'item', id: slot.id, verb: 'Pakai' };
      canvas.style.cursor = 'pointer';
      return;
    }
    const tab = roomTabs().find((t) => inside(t, point.x, point.y));
    if (tab) {
      state.hover = { kind: 'room', id: tab.id, verb: 'Ke Ruangan' };
      canvas.style.cursor = 'pointer';
      return;
    }
    const hotspot = hotspotAt(state.room, point.x, point.y);
    if (hotspot) {
      const verb = hotspot.verb(world);
      state.hover = { kind: 'hotspot', id: hotspot.id, verb, label: hotspot.label };
      canvas.style.cursor = 'pointer';
      return;
    }
    state.hover = null;
    canvas.style.cursor = 'default';
  }

  function click(point) {
    // The ending panel owns every click until the story restarts.
    if (state.flags.ending) return;
    if (state.flags.endingChoice) {
      const button = endingButtons().find((b) => inside(b, point.x, point.y));
      if (button) {
        chooseEnding(world, button.id);
        actions |= ACTION_CONFIRM;
      }
      return;
    }
    if (state.motifMode) {
      const tile = motifTiles().find((t) => inside(t, point.x, point.y));
      if (tile) {
        pressMotif(world, tile.id);
        actions |= ACTION_CONFIRM;
      } else {
        state.motifMode = false;
      }
      return;
    }
    const slots = inventorySlots(state.inventory.list());
    const slot = slots.find((s) => inside(s, point.x, point.y));
    if (slot) {
      world.selectItem(slot.id);
      state.dialogue = { speaker: 'Raka', text: `${ITEMS[slot.id].name} dipilih — klik sebuah hotspot untuk menggunakannya. ${ITEMS[slot.id].blurb}` };
      return;
    }
    const tab = roomTabs().find((t) => inside(t, point.x, point.y));
    if (tab) {
      world.switchRoom(tab.id);
      state.dialogue = { speaker: 'Raka', text: `Raka berjalan ke ${ROOMS.find((r) => r.id === tab.id).name}.` };
      return;
    }
    const hotspot = hotspotAt(state.room, point.x, point.y);
    if (hotspot) {
      const line = world.useHotspot(hotspot, state.selectedItem);
      state.dialogue = line;
      actions |= ACTION_CONFIRM;
    }
  }

  canvas.addEventListener('pointermove', (event) => updateHover(toField(event)));
  canvas.addEventListener('pointerdown', (event) => {
    const point = toField(event);
    updateHover(point);
    click(point);
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape') {
      state.selectedItem = null;
      state.motifMode = false;
    } else if (event.code === 'Digit1') world.switchRoom(ROOMS[0].id);
    else if (event.code === 'Digit2') world.switchRoom(ROOMS[1].id);
    else if (event.code === 'Digit3') world.switchRoom(ROOMS[2].id);
    else return;
    event.preventDefault();
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Test/shot hook: place the pointer without a real event. */
    setHover(point) {
      updateHover(point);
    },
  };
}
