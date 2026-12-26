# Dapur Dimsum

Game latihan membaca lancar untuk anak yang sudah bisa mengeja tetapi belum cepat membaca. Ada 7 level bertahap, koreksi lewat mikrofon, contoh bacaan, latihan Baca Kilat, dan teman slime dimsum sebagai hadiah.

## Jalankan di laptop

```
npm install
npm run dev
```

Buka http://localhost:3000 di Google Chrome.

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
