export type Level = { name: string; hint: string; fast: number; items: string[]; syllable?: boolean };
export type Kind = "bakpao" | "siomay" | "hakau" | "onde" | "lumpia" | "mochi";
export type Friend = { name: string; kind: Kind; color: string; crown?: boolean };

export const LEVELS: Level[] = [
  { name: 'Suku Kata', hint: 'Baca bunyinya langsung', syllable: true, fast: 4,
    items: ['ba', 'bi', 'bu', 'ca', 'cu', 'da', 'du', 'ka', 'ki', 'la', 'li', 'ma', 'mi', 'na', 'pa', 'pi', 'sa', 'su', 'ta', 'ya'] },
  { name: 'Kata Pendek', hint: 'Sambung, jangan dieja', fast: 4,
    items: ['bola', 'sapi', 'buku', 'mata', 'kuda', 'roti', 'susu', 'meja', 'topi', 'nasi', 'gigi', 'baju', 'kaki', 'dadu', 'sapu', 'keju'] },
  { name: 'Kata Panjang', hint: 'Satu tarikan napas', fast: 5,
    items: ['sepatu', 'kelapa', 'celana', 'boneka', 'rumah', 'makan', 'minum', 'kapal', 'pensil', 'mobil', 'jendela', 'sepeda', 'kereta', 'dompet', 'lampu', 'pisang'] },
  { name: 'Ng dan Ny', hint: 'Bunyi yang menempel', fast: 5,
    items: ['bunga', 'nyamuk', 'kucing', 'burung', 'singa', 'payung', 'nyanyi', 'monyet', 'bintang', 'kacang', 'pinguin', 'penyu', 'mangga', 'kunyit', 'udang', 'jagung'] },
  { name: 'Dua Tiga Kata', hint: 'Baca terus sampai habis', fast: 7,
    items: ['ibu memasak', 'adik tidur', 'ayam berkokok', 'bola merah', 'kucing lucu', 'saya suka dimsum', 'ayah baca buku', 'ikan berenang', 'baju baru', 'susu cokelat', 'burung bisa terbang', 'kakak naik sepeda'] },
  { name: 'Kalimat', hint: 'Baca seperti bercerita', fast: 10,
    items: ['adik makan roti manis', 'ibu pergi ke pasar', 'kucing itu tidur di kursi', 'ayah mencuci mobil merah', 'kami bermain di taman', 'bunga di kebun sangat indah', 'saya minum susu setiap pagi', 'kakak menggambar seekor singa', 'burung kecil hinggap di dahan', 'nenek memasak sayur bayam'] },
  { name: 'Cerita Slime', hint: 'Lancar dan santai', fast: 14,
    items: ['si momo adalah slime dimsum yang lucu', 'momo suka melompat di dalam kukusan', 'pada pagi hari momo mencari teman', 'ia bertemu bakpao yang sedang menangis', 'momo memberi bakpao sebuah balon merah', 'bakpao pun tersenyum dengan gembira', 'mereka berdua bermain sampai sore', 'malam tiba dan momo tidur nyenyak'] },
];

// Teman dimsum yang bisa dikoleksi. Urutan = urutan hadiah.
export const FRIENDS: Friend[] = [
  { name: 'Momo', kind: 'bakpao', color: '#fff4e2' },
  { name: 'Sio', kind: 'siomay', color: '#ffd45c' },
  { name: 'Kaka', kind: 'hakau', color: '#ffc2d1' },
  { name: 'Onde', kind: 'onde', color: '#e8a04c' },
  { name: 'Lulu', kind: 'lumpia', color: '#f2b450' },
  { name: 'Mochi', kind: 'mochi', color: '#b8e6a3' },
  { name: 'Pandan', kind: 'bakpao', color: '#a8dd8c' },
  { name: 'Ubi', kind: 'mochi', color: '#c9a8f0' },
  { name: 'Keju', kind: 'siomay', color: '#ffe58a' },
  { name: 'Stroberi', kind: 'bakpao', color: '#ff9eb0' },
  { name: 'Biru', kind: 'hakau', color: '#a9d8ff' },
  { name: 'Coklat', kind: 'onde', color: '#a8714a' },
  { name: 'Mangga', kind: 'mochi', color: '#ffbf47' },
  { name: 'Raja Emas', kind: 'siomay', color: '#ffc61a', crown: true },
];
