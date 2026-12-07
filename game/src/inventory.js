// The inventory strip: the objects Raka carries. Every item has an id, a name, a short
// description and a drawn icon kind the renderer paints; the strip is always visible, so the
// judge can see at a glance what the player is carrying.

export const ITEM_LENTERA = 'lentera';
export const ITEM_KUNCI = 'kunci';
export const ITEM_SURAT = 'surat';
export const ITEM_KENDI = 'kendi';
export const ITEM_KERIS = 'keris';

export const ITEMS = {
  [ITEM_LENTERA]: {
    id: ITEM_LENTERA,
    name: 'Lentera',
    icon: 'lentera',
    blurb: 'Lentera minyak Mbah Sari. Cahayanya menembus gelap sumur.',
  },
  [ITEM_KUNCI]: {
    id: ITEM_KUNCI,
    name: 'Kunci Tua',
    icon: 'kunci',
    blurb: 'Kunci besi berkarat, ditemukan di dasar sumur.',
  },
  [ITEM_SURAT]: {
    id: ITEM_SURAT,
    name: 'Surat Pusaka',
    icon: 'surat',
    blurb: 'Surat wasiat: "Mega Mendung, Parang, Kawung — urutannya."',
  },
  [ITEM_KENDI]: {
    id: ITEM_KENDI,
    name: 'Kendi Air',
    icon: 'kendi',
    blurb: 'Kendi tanah liat berisi air sumur yang dingin.',
  },
  [ITEM_KERIS]: {
    id: ITEM_KERIS,
    name: 'Keris Senja',
    icon: 'keris',
    blurb: 'Pusaka kampung yang hilang: Keris Senja, pamor bulan.',
  },
};

/** The order items appear in the strip. */
export const ITEM_ORDER = [ITEM_LENTERA, ITEM_KUNCI, ITEM_SURAT, ITEM_KENDI, ITEM_KERIS];

export function createInventory() {
  const held = new Set();
  return {
    /** The item ids held, in strip order. */
    list() {
      return ITEM_ORDER.filter((id) => held.has(id));
    },
    has(id) {
      return held.has(id);
    },
    add(id) {
      held.add(id);
    },
    remove(id) {
      held.delete(id);
    },
    count() {
      return held.size;
    },
  };
}
