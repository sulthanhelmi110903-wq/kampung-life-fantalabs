# Mabar Kampung Life dengan Firebase gratis

Fitur mabar memakai Firebase Realtime Database lewat REST dan Server-Sent Events, tanpa SDK tambahan. Yang dikirim hanya posisi, arah, frame, nama, tampilan, ringkasan rumah, chat, emote, event aktivitas, dan snapshot NPC dari host. Save, uang, dan barang tetap lokal.

## Aktifkan

1. Buat project Firebase gratis (Spark).
2. Tambahkan Realtime Database.
3. Salin `databaseURL`, contoh `https://NAMA-default-rtdb.firebaseio.com`.
4. Di game buka **Mabar**, buka **Konfigurasi Firebase gratis**, tempel JSON seperti:

```json
{"databaseURL":"https://NAMA-default-rtdb.firebaseio.com","apiKey":"API_KEY_WEB"}
```

5. Simpan config, buat room, bagikan kode 6 karakter. Teman menempel config yang sama lalu gabung dengan kode itu.

Config tersimpan hanya di perangkat (`kl.firebase`). Untuk rilis publik, config dapat disediakan lewat `window.KAMPUNG_FIREBASE` sebelum game dimuat.

## Aturan database contoh

Aturan ini hanya membuka jalur room mabar. Tetap pantau kuota dan penyalahgunaan; untuk publik besar tambahkan Firebase Authentication dan validasi ukuran/bentuk data.

```json
{
  "rules": {
    "kampungLife": {
      "rooms": {
        "$room": {
          ".read": true,
          ".write": true
        }
      }
    }
  }
}
```

## Hemat kuota

- Posisi dikirim paling cepat tiap 150 ms saat berubah, heartbeat 2,5 detik.
- Snapshot NPC host tiap 1 detik.
- Chat dibatasi 120 karakter dan tampilan 30 pesan terakhir.
- Pemain basi lebih dari 15 detik disembunyikan.
- Rumah teman dirender ringkas berjajar di lahan mabar, bukan save penuh.

## Demo lokal

Tanpa Firebase, tombol **Demo lokal 2 pemain** memakai BroadcastChannel antar-tab browser yang sama. Tombol **pemain demo** menambahkan satu karakter demo berlabel jelas. Mode ini bukan online dan UI menyebutnya demo lokal.
