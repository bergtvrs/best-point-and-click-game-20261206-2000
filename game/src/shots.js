// The screenshot scenes behind ?shot=cover|dapur|gudang|ending. Each one sets the real
// world to a story beat — the same flags, inventory and dialogue a player would reach by
// playing — and places Raka and the pointer where the beat reads best, so the frame is what
// a real game looks like and the same seed always gives the same frame.
import { ITEM_KENDI, ITEM_KERIS, ITEM_KUNCI, ITEM_LENTERA, ITEM_SURAT } from './inventory.js';
import { HOTSPOTS } from './world.js';
import { SCREEN_ENDING, SCREEN_PLAY } from './render.js';

/** Put the pointer over a hotspot so its verb label shows in the shot. */
function hoverHotspot(state, hotspotId, world) {
  const h = HOTSPOTS[hotspotId];
  state.mouse = { x: h.x + h.w / 2, y: h.y + h.h / 2 };
  state.hover = { kind: 'hotspot', id: hotspotId, verb: h.verb(world), label: h.label };
}

/**
 * Set `world` to the named scene and return the screen to draw. Unknown names stage the cover.
 */
export function stageShot(name, world) {
  const state = world.state;
  const f = state.flags;
  world.reset();

  if (name === 'dapur') {
    f.heardStory = true;
    f.wellLit = true;
    world.solved.add('cerita');
    world.solved.add('lentera');
    world.solved.add('sumur');
    state.inventory.add(ITEM_LENTERA);
    state.inventory.add(ITEM_KENDI);
    world.switchRoom('dapur');
    state.player.x = 760;
    state.player.targetX = 760;
    state.dialogue = { speaker: 'Raka', text: 'Cahaya lentera turun ke dasar sumur… ada yang berkilau! Sebuah kunci tua tersangkut di batu.' };
    hoverHotspot(state, 'sumur', world);
    return { screen: SCREEN_PLAY };
  }

  if (name === 'gudang') {
    f.heardStory = true;
    f.wellLit = true;
    f.chestOpen = true;
    f.letterRead = true;
    for (const id of ['cerita', 'lentera', 'sumur', 'kunci', 'peti', 'surat']) world.solved.add(id);
    state.inventory.add(ITEM_KUNCI);
    state.inventory.add(ITEM_SURAT);
    world.switchRoom('gudang');
    state.player.x = 470;
    state.player.targetX = 470;
    state.dialogue = {
      speaker: 'Mbah Sari',
      text: 'Surat itu wasiat kakekmu. Motif Mega Mendung dulu, Nak — lukisan di gudang itu kuncinya. Aku ingat betul.',
    };
    hoverHotspot(state, 'lukisan', world);
    return { screen: SCREEN_PLAY };
  }

  if (name === 'ending') {
    f.heardStory = true;
    f.wellLit = true;
    f.chestOpen = true;
    f.letterRead = true;
    f.motifDone = true;
    f.rackOpen = true;
    for (const id of ['cerita', 'lentera', 'sumur', 'kunci', 'peti', 'surat', 'motif', 'keris', 'akhir']) world.solved.add(id);
    state.inventory.add(ITEM_LENTERA);
    state.inventory.add(ITEM_KUNCI);
    state.inventory.add(ITEM_SURAT);
    state.inventory.add(ITEM_KERIS);
    f.ending = 'kembali';
    state.moves = 24;
    world.switchRoom('gudang');
    state.player.x = 700;
    state.player.targetX = 700;
    state.dialogue = { speaker: 'Mbah Sari', text: 'Keris Senja… kau menemukannya, Nak. Pusaka kembali ke penjaganya.' };
    return { screen: SCREEN_ENDING };
  }

  // Cover: the beranda, Mbah Sari mid-story, lentera already in the bag, two objects in it.
  f.heardStory = true;
  world.solved.add('cerita');
  state.inventory.add(ITEM_LENTERA);
  state.inventory.add(ITEM_KENDI);
  world.switchRoom('beranda');
  state.player.x = 420;
  state.player.targetX = 420;
  state.dialogue = {
    speaker: 'Mbah Sari',
    text: 'Raka… kau pulang juga. Keris Senja hilang dari gudang semalam. Kampung ini kehilangan pusakanya, Nak.',
  };
  hoverHotspot(state, 'mbah', world);
  return { screen: SCREEN_PLAY };
}
