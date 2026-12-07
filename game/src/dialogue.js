// Dialogue: every line the game speaks, and Mbah Sari's memory. She answers differently
// after each clue Raka finds — the NPC remembers what the player did, and the dialogue bar
// under the scene always shows the line that matches the story's progress.

export const SPEAKER_RAKA = 'Raka';
export const SPEAKER_MBAH = 'Mbah Sari';
export const SPEAKER_KUCING = 'Kucing';
export const SPEAKER_SURAT = 'Surat Wasiat';

/** Mbah Sari's talk line, chosen by what Raka has already found: she remembers. */
export function mbahTalk(world) {
  const f = world.flags;
  const inv = world.inventory;
  if (inv.has('keris')) {
    return {
      speaker: SPEAKER_MBAH,
      text: 'Keris Senja… kau menemukannya, Nak. Sekarang pilih: kembalikan padaku, atau serahkan untuk kampung?',
    };
  }
  if (f.letterRead) {
    return {
      speaker: SPEAKER_MBAH,
      text: 'Surat itu wasiat kakekmu. Motif Mega Mendung dulu, Nak — lukisan di gudang itu kuncinya. Aku ingat betul.',
    };
  }
  if (f.chestOpen) {
    return {
      speaker: SPEAKER_MBAH,
      text: 'Peti itu terbuka? Di dalamnya ada surat kakekmu. Baca baik-baik, Nak — jawabannya di sana.',
    };
  }
  if (inv.has('kunci')) {
    return {
      speaker: SPEAKER_MBAH,
      text: 'Kunci tua itu! Itu kunci peti pusaka. Cepat ke gudang, Nak — sebelum malam benar-benar turun.',
    };
  }
  if (f.wellLit) {
    return {
      speaker: SPEAKER_MBAH,
      text: 'Sumur itu sudah terang sekarang. Turunkan pandanganmu ke dasarnya, Nak — ada yang berkilau di sana.',
    };
  }
  if (inv.has('lentera')) {
    return {
      speaker: SPEAKER_MBAH,
      text: 'Bawa lentera itu ke sumur, Nak. Gelap di sana menyimpan apa yang kita cari.',
    };
  }
  if (f.heardStory) {
    return {
      speaker: SPEAKER_MBAH,
      text: 'Ambillah lentera di beranda itu, Nak. Sumur tua di dapur terlalu gelap tanpa cahaya.',
    };
  }
  return {
    speaker: SPEAKER_MBAH,
    text: 'Raka… kau pulang juga. Keris Senja hilang dari gudang semalam. Kampung ini kehilangan pusakanya, Nak.',
  };
}

/** The cat's lines: it watches the well, and it remembers being fed. */
export function catTalk(world) {
  if (world.flags.catFed) {
    return { speaker: SPEAKER_KUCING, text: 'Meong~ (Kucing itu mengeong pelan ke arah sumur, lalu menatapmu. Ia seperti tahu sesuatu.)' };
  }
  return { speaker: SPEAKER_KUCING, text: 'Meong! (Kucing itu duduk di tepi sumur, ekornya menunjuk ke dalam gelap.)' };
}

/** The announcement board's text. */
export const PAPAN_TEXT = {
  speaker: SPEAKER_RAKA,
  text: '“PENGUMUMAN: Keris Senja, pusaka Kampung Senja, hilang dari Gudang Pusaka. Siapa menemukan, lapor ke Mbah Sari.”',
};

/** The letter, read aloud when Raka takes it from the chest. */
export const SURAT_TEXT = {
  speaker: SPEAKER_SURAT,
  text: '“Anakku — rak pusaka hanya terbuka bagi yang ingat motif leluhur: Mega Mendung dulu, lalu Parang, lalu Kawung. — Kakek”',
};

/** The motif puzzle's tiles, in the order the letter gives. */
export const MOTIF_ORDER = ['mega', 'parang', 'kawung'];
export const MOTIFS = {
  mega: { id: 'mega', name: 'Mega Mendung', blurb: 'awan berlapis' },
  parang: { id: 'parang', name: 'Parang', blurb: 'lereng terjal' },
  kawung: { id: 'kawung', name: 'Kawung', blurb: 'bunga aren' },
};

/** The two endings, chosen at Mbah Sari's side with the keris in hand. */
export const ENDINGS = {
  kembali: {
    id: 'kembali',
    title: 'PUSAKA KEMBALI',
    text: 'Raka menyerahkan Keris Senja ke tangan Mbah Sari. “Pusaka kembali ke penjaganya,” bisiknya. Lentera beranda menyala sampai pagi.',
  },
  kampung: {
    id: 'kampung',
    title: 'MILIK KAMPUNG',
    text: 'Keris Senja kini terpajang di balai kampung, dijaga bersama. “Pusaka bukan milik satu orang,” kata Mbah Sari, bangga. “Ia milik kita semua.”',
  },
};

/** The objective line in the footer, always naming the next story step. */
export function objective(world) {
  const f = world.flags;
  const inv = world.inventory;
  if (f.ending) return 'Misteri selesai — terima kasih sudah bermain.';
  if (inv.has('keris')) return 'Tujuan: Bawa Keris Senja kembali ke Mbah Sari di beranda.';
  if (f.motifDone && !f.rackOpen) return 'Tujuan: Buka Rak Pusaka di gudang.';
  if (f.motifDone) return 'Tujuan: Ambil Keris Senja dari rak pusaka.';
  if (f.letterRead) return 'Tujuan: Cocokkan motif di Lukisan Batik — Mega Mendung, Parang, Kawung.';
  if (f.chestOpen) return 'Tujuan: Ambil dan baca Surat di dalam peti.';
  if (inv.has('kunci')) return 'Tujuan: Buka Peti di Gudang Pusaka dengan Kunci Tua.';
  if (f.wellLit) return 'Tujuan: Ambil Kunci Tua dari dasar sumur.';
  if (inv.has('lentera')) return 'Tujuan: Terangi Sumur Tua di dapur dengan Lentera.';
  if (f.heardStory) return 'Tujuan: Ambil Lentera di beranda warung.';
  return 'Tujuan: Dengarkan cerita Mbah Sari di beranda.';
}
