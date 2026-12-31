# Dapur Dimsum

Game latihan membaca lancar untuk anak yang sudah bisa mengeja tetapi belum cepat membaca. Ada 7 level bertahap, koreksi lewat mikrofon, contoh bacaan, latihan Baca Kilat, dan teman slime dimsum sebagai hadiah.

Level: Suku Kata, Kata Pendek, Kata Panjang, Ng dan Ny, Dua Tiga Kata, Kalimat, Cerita Slime.

Dibuat dengan Next.js 16, React 19, dan TypeScript. Mikrofon dan suara contoh memakai Web Speech API bawaan browser.

## Jalankan di laptop

```
npm install
npm run dev
```

Buka http://localhost:3000 di Google Chrome.

Perintah lain:

```
npm test        # tes logika suku kata dan penilaian
npm run build   # build produksi
```

## Struktur

```
app/page.tsx          layar login, peta level, koleksi, bintang dan hadiah
components/Play.tsx   layar bermain, penilaian, bantuan
components/Gift.tsx   buka hadiah
components/art.tsx    gambar slime dimsum dan ikon (SVG)
lib/data.ts           daftar level, kata, dan teman dimsum
lib/logic.ts          pemenggalan suku kata dan cek jawaban
lib/voice.ts          mikrofon dan suara contoh
lib/sound.ts          musik dan efek
lib/store.ts          progres di localStorage
```

## Deploy ke Vercel

```
npx vercel login
npx vercel --prod
```

## Catatan

- Mikrofon memakai pengenal suara bawaan browser (paling baik di Chrome, butuh internet). Suara dikirim ke layanan browser untuk dikenali.
- Suku kata pendek sering salah dengar. Nyalakan "Mode pendamping" di peta kalau perlu.
- Progres disimpan di browser perangkat itu, per nama.
- Daftar kata ada di `lib/data.ts`.
