# KAMPUNG SENJA — Point & Click Mystery

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bergtvrs/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bergtvrs/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

**3 rooms, 12 hotspots, 9 story puzzles, 1 missing heirloom, 2 endings** — a point
and click mystery for the [best-point-and-click-game-20261206-2000 bounty](https://make.fun/c/best-point-and-click-game-20261206-2000)
($100, 50 places).

Raka pulang kampung saat senja — dan Keris Senja, pusaka Kampung Senja, hilang dari
Gudang Pusaka. Dengarkan cerita Mbah Sari, terangi sumur tua dengan lentera,
temukan Kunci Tua, buka peti, baca Surat Wasiat, cocokkan motif batik di lukisan,
dan putuskan sendiri akhir pusaka itu: kembali ke penjaganya, atau milik kampung.

## The loop

Klik hotspot → Raka berjalan ke sana dan langsung menjawab (Lihat / Ambil /
Bicara / Pakai — kursor selalu memberi tahu apa yang merespons) → dialog di
bawah scene berubah mengikuti progres → Mbah Sari **ingat** apa yang sudah kau
temukan dan merespons berbeda setiap kali.

**9 teka-teki berantai dari cerita** (bukan combine acak): dengar cerita →
ambil Lentera → terangi Sumur → temukan Kunci Tua → buka Peti → baca Surat →
cocokkan motif Mega Mendung–Parang–Kawung di Lukisan → buka Rak Pusaka →
ambil Keris Senja → pilih 1 dari **2 akhir** bersama Mbah Sari.

## Rooms

| Room | Hotspots |
| --- | --- |
| Beranda Warung Senja | Mbah Sari, Lentera, Etalase, Papan Pengumuman |
| Dapur & Sumur | Sumur Tua, Tungku, Kucing, Tempayan |
| Gudang Pusaka | Peti Terkunci, Lukisan Batik, Rak Pusaka, Jendela Bulan |

Inventory strip selalu terlihat (Lentera, Kunci Tua, Surat Pusaka, Kendi Air,
Keris Senja) — klik benda untuk memilihnya, lalu klik hotspot untuk menggunakannya.

## Controls

| Input | Action |
| --- | --- |
| Klik hotspot | berjalan ke sana + Lihat / Ambil / Bicara / Pakai |
| Klik benda di tas | memilih benda untuk dipakai |
| 1 / 2 / 3 | pindah ruangan (Beranda / Dapur / Gudang) |
| Esc | batalkan pilihan benda / tutup teka-teki motif |
| Klik di layar akhir | main lagi |

## Tech

Vanilla canvas, ES modules, no libraries, fully offline, no network calls, no
copyrighted assets — every background and character is painted in code.
Deterministic seed=1; `?shot=<scene>&seed=1` stages the four screenshot scenes
(cover, dapur, gudang, ending) from the real story state.

```
game/index.html        entry point
game/src/config.js     tuning, layout, palette
game/src/random.js     mulberry32 seeded RNG
game/src/world.js      3 rooms, 12 hotspots, walk-to, story flags
game/src/dialogue.js   dialogue lines + NPC memory + 2 endings
game/src/inventory.js  the always-visible inventory strip
game/src/puzzles.js    the 9 chained story puzzles + motif + endings
game/src/input.js      pointer, hover verbs, inventory + room tabs
game/src/render.js     painted scenes, characters, HUD, dialogue, inventory
game/src/shots.js      deterministic screenshot scenes
game/src/main.js       boot, loop, __shotReady
```

Serve locally with `node serve.ts`, then open http://localhost:8080.
