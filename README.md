# Dapur Dimsum

Game belajar lancar membaca: 7 level, koreksi lewat mikrofon, teman slime dimsum.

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
- Suku kata pendek sering salah dengar. Nyalakan "Dibantu kakak" di peta kalau perlu.
- Progres disimpan di browser perangkat itu, per nama.
- Daftar kata ada di `lib/data.ts`.
