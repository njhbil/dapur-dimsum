# Catatan lanjutan: Dapur Dimsum

## Tujuan
Game untuk adik (mau naik kelas 2) yang masih mengeja dan belum lancar membaca. Dia suka slime dan dimsum. Anak menjawab dengan suara, game memberi tahu kalau salah dan mencontohkan caranya. Ada level, login dummy, hadiah, dan musik. Target deploy: Vercel.

Balas pemilik proyek dalam bahasa Indonesia santai.

## Perintah
- `npm run dev` (buka http://localhost:3000 di Chrome)
- `npm test` (logika suku kata dan penilaian)
- `npm run build`
- `npx vercel --prod` (perlu `npx vercel login` dulu)

TypeScript sengaja versi 5: versi 7 gagal jalan di laptop ini.

## Peta kode
- `app/page.tsx`: layar login, peta level, koleksi, logika bintang dan hadiah
- `components/Play.tsx`: layar bermain, penilaian, bantuan
- `components/Gift.tsx`: buka hadiah
- `components/art.tsx`: gambar slime dimsum dan ikon (SVG)
- `lib/data.ts`: daftar level, kata, dan teman dimsum
- `lib/logic.ts`: pemenggalan suku kata dan cek jawaban
- `lib/voice.ts`: mikrofon dan suara contoh
- `lib/sound.ts`: musik dan efek
- `lib/store.ts`: progres di localStorage

## Sudah dicek
- Tes logika dan build lolos.
- Satu ronde level 1 dimainkan sampai hadiah lewat mode "Dibantu kakak".

## Belum dikerjakan
- [ ] Coba mikrofon dengan suara asli, terutama level 1 (suku kata pendek sering salah dengar).
- [ ] Lihat lagi layar hadiah setelah jarak tutup kukusan diperbaiki.
- [ ] Cek tampilan peta dan layar bermain di HP (baru layar login yang dicek).
- [ ] Deploy ke Vercel.
- [ ] Belum ada git; `git init` kalau mau simpan riwayat.

Folder `../baca-dimsum` adalah versi awal HTML biasa, sudah tidak dipakai.
