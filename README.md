[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Junior-Coding-ID/turkey-run-game-v5/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Junior-Coding-ID/turkey-run-game-v5/reward.svg)](https://make.fun/c/turkey-run-game-01)

# NO DINNER TODAY! — Thanksgiving Turkey Escape

**Tagline:** Jump the oven. Duck the blade. Spill the gravy.

Pippin si kalkun kabur dari dapur Thanksgiving sebelum jadi hidangan. Lari 300 meter melewati Harvest Farmyard, Barn & Pantry, dan Roasting Kitchen — lompat api oven 450°F, slide di bawah pisau carving, sembunyi di jerami, dan jatuhkan Farmer Hollis dengan jebakan saus. Keluar lewat pintu FREEDOM sebelum waktu 01:30 habis.

## Cara main

- **Lari** ke kanan sejauh 300m menuju pintu FREEDOM.
- **Kumpulkan 12 Jagung Emas** (50 poin tiap satu).
- **Hindari** api oven dan pisau carving — tiap kena, hilang 1 dari 3 hati.
- **Sembunyi** di jerami, peti, atau meja jamuan saat Hollis mencari.
- **Jatuhkan Hollis** dengan 3 jebakan tumpahan (tepung, saus, gravy) — 150 poin tiap jatuh.
- **Kabur tepat waktu**: keluar pintu sebelum 90 detik untuk bonus kabur + bonus hati + bonus kecepatan.

## Kontrol

| Aksi | Keyboard | Mouse |
|---|---|---|
| Lari | A / D atau ← / → | Tahan klik kiri |
| Lompat (tahan = flutter) | W / ↑ / Space | Klik kiri singkat |
| Slide / sembunyi | S / ↓ | Klik kanan |
| Jebakan tumpahan | E / F | Klik properti jebakan |
| Pause / Mute | P / M | — |
| Mulai / ulang | Enter / klik tombol | Klik tombol |

## Skor

`S = 300Z + 50C + 150T + E·(450 + 150L + B(t))`, `B(t) = max(0, 150 − 5·max(0, ⌈t⌉ − 50))`

- Zona selesai: 300 tiap zona (maks 900)
- Jagung: 50 tiap satu (maks 600)
- Hollis terpeleset: 150 tiap zona (maks 450)
- Kabur lewat FREEDOM: 450 + 150 per hati tersisa + bonus kecepatan maks 150
- **Skor maksimum: 3.000.** Peringkat: S ≥ 2.600, A ≥ 2.100, B ≥ 1.500, C < 1.500.

Contoh run S: 3 zona (900) + 11 jagung (550) + 3 jebakan (450) + kabur (450) + 2 hati (300) + kecepatan t=54 (+130) = **2.780, RANK S**.

## Jalankan lokal

```sh
node serve.ts
# buka http://localhost:8080
```

100% file statis lokal, tanpa jaringan. Suara dibuat dengan Web Audio API (M untuk mute).

## Lisensi

MIT — lihat [LICENSE](LICENSE).
