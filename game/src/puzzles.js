// The nine story puzzles, chained by the story itself — never by combining everything
// with everything. Each puzzle names its hotspot, its gate, and what it changes; solvePuzzle
// is the one place a click turns into story progress. `world` is the object createWorld
// returns (its .state is the plain state the renderer reads).
import { ITEM_KENDI, ITEM_KERIS, ITEM_KUNCI, ITEM_LENTERA, ITEM_SURAT } from './inventory.js';
import { MOTIFS, MOTIF_ORDER, PAPAN_TEXT, SURAT_TEXT, catTalk, mbahTalk } from './dialogue.js';

export const PUZZLES = [
  { id: 'cerita', title: 'Dengarkan cerita Mbah Sari' },
  { id: 'lentera', title: 'Ambil Lentera di beranda' },
  { id: 'sumur', title: 'Terangi Sumur Tua dengan Lentera' },
  { id: 'kunci', title: 'Ambil Kunci Tua dari dasar sumur' },
  { id: 'peti', title: 'Buka Peti dengan Kunci Tua' },
  { id: 'surat', title: 'Baca Surat Wasiat di dalam peti' },
  { id: 'motif', title: 'Cocokkan motif batik di Lukisan' },
  { id: 'keris', title: 'Ambil Keris Senja dari Rak Pusaka' },
  { id: 'akhir', title: 'Pilih akhir pusaka bersama Mbah Sari' },
];

function say(state, line) {
  state.dialogue = line;
}

function solved(world, id) {
  if (!world.solved.has(id)) {
    world.solved.add(id);
    return true;
  }
  return false;
}

/**
 * One click, resolved at once: the hotspot, the selected inventory item (or null), and the
 * story flags decide the line, the item gained, and the puzzle solved. Returns the line
 * shown, so the caller can announce it.
 */
export function solvePuzzle(world, hotspot, selectedItem) {
  const state = world.state;
  const f = state.flags;
  const inv = state.inventory;

  switch (hotspot.id) {
    case 'mbah': {
      if (inv.has(ITEM_KERIS)) {
        f.endingChoice = true;
        say(state, mbahTalk(world));
        return state.dialogue;
      }
      if (!f.heardStory) {
        solved(world, 'cerita');
        f.heardStory = true;
      }
      say(state, mbahTalk(world));
      return state.dialogue;
    }

    case 'lentera': {
      if (inv.has(ITEM_LENTERA)) {
        say(state, { speaker: 'Raka', text: 'Lentera sudah di tanganku. Cahayanya hangat — cukup untuk menembus gelap sumur.' });
        return state.dialogue;
      }
      if (!f.heardStory) {
        say(state, { speaker: 'Mbah Sari', text: 'Dengarkan dulu ceritaku, Nak. Lentera itu bukan sekadar lampu — ia penunjuk jalan.' });
        return state.dialogue;
      }
      solved(world, 'lentera');
      inv.add(ITEM_LENTERA);
      say(state, { speaker: 'Raka', text: 'Lentera didapat! Minyaknya masih penuh. Sekarang sumur tua itu tidak lagi menakutkan.' });
      return state.dialogue;
    }

    case 'etalase': {
      if (inv.has(ITEM_KENDI)) {
        say(state, { speaker: 'Raka', text: 'Etalase kayu berisi kain batik, gula aren, dan toples kerupuk. Wangi kampung halaman.' });
        return state.dialogue;
      }
      inv.add(ITEM_KENDI);
      say(state, { speaker: 'Mbah Sari', text: 'Bawa kendi itu, Nak. Air sumur dingin — perjalananmu masih panjang.' });
      return state.dialogue;
    }

    case 'papan': {
      say(state, PAPAN_TEXT);
      return state.dialogue;
    }

    case 'sumur': {
      if (!f.wellLit) {
        if (selectedItem === ITEM_LENTERA || inv.has(ITEM_LENTERA)) {
          solved(world, 'sumur');
          f.wellLit = true;
          say(state, { speaker: 'Raka', text: 'Cahaya lentera turun ke dasar sumur… ada yang berkilau! Sebuah kunci tua tersangkut di batu.' });
          return state.dialogue;
        }
        say(state, { speaker: 'Raka', text: 'Gelap sekali. Ada sesuatu berkilau di dasar sumur — tapi terlalu gelap untuk melihatnya.' });
        return state.dialogue;
      }
      if (!inv.has(ITEM_KUNCI)) {
        solved(world, 'kunci');
        inv.add(ITEM_KUNCI);
        say(state, { speaker: 'Raka', text: 'Kunci Tua didapat! Besi berkarat, berat di tangan — kunci peti pusaka, pasti.' });
        return state.dialogue;
      }
      say(state, { speaker: 'Raka', text: 'Sumur tua itu kini tenang. Airnya memantulkan senja.' });
      return state.dialogue;
    }

    case 'tungku': {
      if (selectedItem === ITEM_KENDI && !f.tungkuLit) {
        f.tungkuLit = true;
        say(state, { speaker: 'Raka', text: 'Air kendi mendidih di atas tungku. Uapnya mengepul — aroma kayu bakar dan jahe.' });
        return state.dialogue;
      }
      say(state, { speaker: 'Raka', text: 'Tungku tanah liat masih hangat. Mbah Sari memasak sayur lodeh di sini setiap pagi.' });
      return state.dialogue;
    }

    case 'kucing': {
      if (selectedItem === ITEM_KENDI && !f.catFed) {
        f.catFed = true;
        say(state, catTalk(world));
        return state.dialogue;
      }
      say(state, catTalk(world));
      return state.dialogue;
    }

    case 'tempayan': {
      say(state, { speaker: 'Raka', text: 'Tempayan berisi air sumur yang jernih dan dingin. Di sinilah Mbah Sari mengambil air setiap subuh.' });
      return state.dialogue;
    }

    case 'peti': {
      if (!f.chestOpen) {
        if (selectedItem === ITEM_KUNCI || inv.has(ITEM_KUNCI)) {
          solved(world, 'peti');
          f.chestOpen = true;
          say(state, { speaker: 'Raka', text: 'Klik! Peti terbuka… di dalamnya ada sepucuk surat, terlipat rapi di atas kain batik.' });
          return state.dialogue;
        }
        say(state, { speaker: 'Raka', text: 'Peti kayu jati terkunci rapat. Gemboknya tua — butuh kunci yang pas.' });
        return state.dialogue;
      }
      if (!inv.has(ITEM_SURAT)) {
        solved(world, 'surat');
        inv.add(ITEM_SURAT);
        f.letterRead = true;
        say(state, SURAT_TEXT);
        return state.dialogue;
      }
      say(state, { speaker: 'Raka', text: 'Peti itu kini kosong — hanya kain batik dan bau kayu jati yang tertinggal.' });
      return state.dialogue;
    }

    case 'lukisan': {
      if (f.motifDone) {
        say(state, { speaker: 'Raka', text: 'Lukisan batik itu kini terbuka sedikit — ada mekanisme di baliknya. Rak pusaka sudah bisa dibuka.' });
        return state.dialogue;
      }
      if (!f.letterRead) {
        say(state, { speaker: 'Raka', text: 'Lukisan batik tua: tiga motif — Mega Mendung, Parang, Kawung. Ada yang aneh… motifnya bisa ditekan?' });
        return state.dialogue;
      }
      state.motifMode = true;
      say(state, { speaker: 'Raka', text: 'Surat itu bilang: Mega Mendung dulu, lalu Parang, lalu Kawung. Tekan motifnya berurutan!' });
      return state.dialogue;
    }

    case 'rak': {
      if (!f.motifDone) {
        say(state, { speaker: 'Raka', text: 'Rak kaca terkunci. Gemboknya bermotif batik — pasti ada hubungannya dengan lukisan di sebelah.' });
        return state.dialogue;
      }
      if (!f.rackOpen) {
        f.rackOpen = true;
        say(state, { speaker: 'Raka', text: 'Rak terbuka! Di dalamnya, di atas kain beludru merah… Keris Senja. Pamornya berkilau seperti bulan.' });
        return state.dialogue;
      }
      if (!inv.has(ITEM_KERIS)) {
        solved(world, 'keris');
        inv.add(ITEM_KERIS);
        say(state, { speaker: 'Raka', text: 'Keris Senja didapat! Beratnya pas di tangan. Sekarang — kembali ke Mbah Sari di beranda.' });
        return state.dialogue;
      }
      say(state, { speaker: 'Raka', text: 'Rak itu kini kosong. Kain beludrunya masih menyimpan bentuk keris yang lama hilang.' });
      return state.dialogue;
    }

    case 'jendela': {
      say(state, { speaker: 'Raka', text: 'Bulan purnama menggantung di atas sawah. Cahayanya jatuh tepat di lukisan batik — seolah menunjuk sesuatu.' });
      return state.dialogue;
    }

    default: {
      say(state, { speaker: 'Raka', text: 'Tidak ada apa-apa di sini.' });
      return state.dialogue;
    }
  }
}

/**
 * A click on one of the three motif tiles while the painting puzzle is open. The tiles
 * must be pressed in the letter's order; a wrong tile resets the sequence.
 */
export function pressMotif(world, motifId) {
  const state = world.state;
  const f = state.flags;
  const expected = MOTIF_ORDER[f.motifStep];
  if (motifId === expected) {
    f.motifStep += 1;
    if (f.motifStep >= MOTIF_ORDER.length) {
      f.motifDone = true;
      f.motifStep = 0;
      state.motifMode = false;
      solved(world, 'motif');
      say(state, { speaker: 'Raka', text: 'Klik-klik-klik! Ada bunyi dari arah rak pusaka… gembok motifnya terbuka!' });
    } else {
      say(state, { speaker: 'Raka', text: `${MOTIFS[motifId].name}… benar. Lanjut: ${MOTIFS[MOTIF_ORDER[f.motifStep]].name}.` });
    }
  } else {
    f.motifStep = 0;
    say(state, { speaker: 'Raka', text: `Bukan ${MOTIFS[motifId].name}. Surat itu bilang urutannya Mega Mendung, Parang, Kawung — coba lagi dari awal.` });
  }
  return state.dialogue;
}

/** Choose one of the two endings at Mbah Sari's side. */
export function chooseEnding(world, endingId) {
  const state = world.state;
  state.flags.ending = endingId;
  state.flags.endingChoice = false;
  solved(world, 'akhir');
  return state.flags.ending;
}
