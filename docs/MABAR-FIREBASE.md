# Mabar Kampung Life dengan Firebase gratis

Fitur mabar memakai Firebase Realtime Database lewat REST dan Server-Sent Events, tanpa SDK tambahan. Yang dikirim hanya posisi, arah, frame, nama, tampilan, ringkasan rumah, chat, emote, event aktivitas, dan snapshot NPC dari host. Save, uang, dan barang tetap lokal.

## Config bawaan sudah terintegrasi

Config publik project **kampung-life** sudah tertanam sebagai default di `src/mabar.ts` (`DEFAULT_FIREBASE`), jadi pemain tidak perlu menempel config apa pun:

```json
{"databaseURL":"https://kampung-life-default-rtdb.asia-southeast1.firebasedatabase.app","apiKey":"AIzaSyCmXSAtABT60Ar22Y5k7i6_H0nVe0V52f4","projectId":"kampung-life"}
```

`apiKey` web Firebase bukan rahasia; yang menjaga akses adalah rules Realtime Database di bawah. Panel Mabar menyebut **config bawaan aktif** bila default ini yang dipakai.

Cara pakai: buka **Mabar**, tekan **Buat room Firebase**, bagikan kode 6 karakter. Teman membuka **Mabar**, memasukkan kode yang sama, lalu **Gabung Firebase**.

### Override (opsional)

Prioritas config: `window.KAMPUNG_FIREBASE` (bila disediakan sebelum game dimuat) → config tersimpan di perangkat (`localStorage` kunci `kl.firebase`, diisi lewat panel **Konfigurasi Firebase gratis**) → config bawaan di atas. Untuk kembali ke config bawaan, kosongkan kotak config di panel lalu simpan.

## Syarat: rules harus dipasang pemilik project

Config saja tidak cukup: Realtime Database menolak baca/tulis sampai rules di bawah dipasang. Uji REST terakhir (1 Jan 2027) ke room uji: `GET` dan `PUT` sama-sama ditolak **401 Permission denied**, artinya rules ini belum terpasang. Selama belum dipasang, game menampilkan pesan Permission denied yang jelas dan mode demo lokal tetap bisa dipakai.

Pemilik project memasangnya sekali di Firebase Console: **Realtime Database → Rules**, tempel JSON berikut persis, lalu **Publish**.

## Rules yang perlu dipasang (persis)

Hanya jalur `kampungLife/rooms/<kode>` yang boleh dibaca/ditulis; di luar jalur itu tidak ada izin, jadi ditolak secara default. Validasi membatasi cabang, field, tipe, dan ukuran data sesuai yang benar-benar dikirim game (chat maks. 120 karakter, snapshot NPC maks. 90, pemain per room maks. 32).

```json
{
  "rules": {
    "kampungLife": {
      "rooms": {
        "$room": {
          ".read": true,
          ".write": true,
          ".validate": "$room.matches(/^[A-Z0-9]{1,6}$/)",
          "meta": {
            ".validate": "newData.hasChildren(['created', 'by', 'version'])",
            "created": { ".validate": "newData.isNumber() && newData.val() > 0" },
            "by": { ".validate": "newData.isString() && newData.val().length <= 64" },
            "version": { ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 99" },
            "$other": { ".validate": false }
          },
          "players": {
            ".validate": "newData.numChildren() <= 32",
            "$pid": {
              ".validate": "newData.hasChildren(['id', 'name', 'x', 'y', 'dir', 'frame', 'shirt', 'pants', 'hair', 'area', 'house', 'land', 'roof', 'wall', 'emote', 'emoteAt', 'joined', 'seen'])",
              "id": { ".validate": "newData.isString() && newData.val().length <= 32" },
              "name": { ".validate": "newData.isString() && newData.val().length <= 64" },
              "x": { ".validate": "newData.isNumber() && newData.val() >= -10000 && newData.val() <= 10000" },
              "y": { ".validate": "newData.isNumber() && newData.val() >= -10000 && newData.val() <= 10000" },
              "dir": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 7" },
              "frame": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 64" },
              "shirt": { ".validate": "newData.isString() && newData.val().length <= 16" },
              "pants": { ".validate": "newData.isString() && newData.val().length <= 16" },
              "hair": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 64" },
              "area": { ".validate": "newData.isString() && newData.val().length <= 16" },
              "house": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 16" },
              "land": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 16" },
              "roof": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 16" },
              "wall": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 16" },
              "emote": { ".validate": "newData.isString() && newData.val().length <= 32" },
              "emoteAt": { ".validate": "newData.isNumber() && newData.val() >= 0" },
              "joined": { ".validate": "newData.isNumber() && newData.val() > 0" },
              "seen": { ".validate": "newData.isNumber() && newData.val() > 0" },
              "$other": { ".validate": false }
            }
          },
          "chats": {
            "$cid": {
              ".validate": "newData.hasChildren(['id', 'from', 'name', 'text', 'at'])",
              "id": { ".validate": "newData.isString() && newData.val().length <= 32" },
              "from": { ".validate": "newData.isString() && newData.val().length <= 32" },
              "name": { ".validate": "newData.isString() && newData.val().length <= 64" },
              "text": { ".validate": "newData.isString() && newData.val().length <= 120" },
              "at": { ".validate": "newData.isNumber() && newData.val() > 0" },
              "$other": { ".validate": false }
            }
          },
          "npc": {
            ".validate": "newData.hasChildren(['host', 'at'])",
            "host": { ".validate": "newData.isString() && newData.val().length <= 32" },
            "at": { ".validate": "newData.isNumber() && newData.val() > 0" },
            "list": {
              ".validate": "newData.numChildren() <= 90",
              "$i": {
                ".validate": "newData.hasChildren(['name', 'x', 'y', 'room'])",
                "name": { ".validate": "newData.isString() && newData.val().length <= 64" },
                "x": { ".validate": "newData.isNumber() && newData.val() >= -10000 && newData.val() <= 10000" },
                "y": { ".validate": "newData.isNumber() && newData.val() >= -10000 && newData.val() <= 10000" },
                "room": { ".validate": "newData.isString() && newData.val().length <= 32" },
                "$other": { ".validate": false }
              }
            },
            "$other": { ".validate": false }
          },
          "event": {
            ".validate": "newData.hasChildren(['id', 'kind', 'label', 'x', 'y', 'at', 'from'])",
            "id": { ".validate": "newData.isString() && newData.val().length <= 32" },
            "kind": { ".validate": "newData.isString() && newData.val().length <= 32" },
            "label": { ".validate": "newData.isString() && newData.val().length <= 64" },
            "x": { ".validate": "newData.isNumber() && newData.val() >= -10000 && newData.val() <= 10000" },
            "y": { ".validate": "newData.isNumber() && newData.val() >= -10000 && newData.val() <= 10000" },
            "at": { ".validate": "newData.isNumber() && newData.val() > 0" },
            "from": { ".validate": "newData.isString() && newData.val().length <= 64" },
            "$other": { ".validate": false }
          },
          "$other": { ".validate": false }
        }
      }
    }
  }
}
```

Catatan keamanan dan batasan:

- Tanpa Firebase Authentication, siapa pun yang tahu kode room bisa membaca/menulis room itu; kode room adalah kunci aksesnya. Jangan taruh data pribadi di nama/chat.
- Validasi ukuran di atas menahan data raksasa/field asing, tetapi tidak menghentikan spam chat/room. Pantau kuota Spark dan hapus room lama di Console bila perlu; chat lama tidak dibersihkan otomatis oleh game.
- Untuk publik besar, tambahkan Firebase Authentication dan batasi tulis per pengguna.

Setelah rules terpasang, verifikasi dengan membuat room dari game (atau `PUT`/`GET` REST ke `kampungLife/rooms/<KODE>.json` harus tidak lagi 401).

## Hemat kuota

- Posisi dikirim paling cepat tiap 150 ms saat berubah, heartbeat 2,5 detik.
- Snapshot NPC host tiap 1 detik.
- Chat dibatasi 120 karakter dan tampilan 30 pesan terakhir.
- Pemain basi lebih dari 15 detik disembunyikan.
- Rumah teman dirender ringkas berjajar di lahan mabar, bukan save penuh.

## Demo lokal

Tombol **Demo lokal 2 pemain** memakai BroadcastChannel antar-tab browser yang sama, tanpa Firebase. Tombol **pemain demo** menambahkan satu karakter demo berlabel jelas. Mode ini bukan online dan UI menyebutnya demo lokal.
