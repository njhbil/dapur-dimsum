const VOWELS = "aiueo";
const DIGRAPHS = ["ng", "ny", "sy", "kh"];

export type Status = "benar" | "eja" | "salah";
export type Verdict = { status: Status; hit: boolean[]; heard: string };

/** Pemenggalan suku kata bahasa Indonesia untuk kata sederhana. */
export function syllables(word: string): string[] {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  const units: string[] = [];
  for (let i = 0; i < w.length; i++) {
    const two = w.slice(i, i + 2);
    if (DIGRAPHS.includes(two)) {
      units.push(two);
      i++;
    } else units.push(w[i]);
  }
  const isV = (u: string) => u.length === 1 && VOWELS.includes(u);
  const vowelAt: number[] = [];
  units.forEach((u, i) => {
    if (!isV(u)) return;
    const finalDiphthong =
      i === units.length - 1 && i > 1 && vowelAt.includes(i - 1) && ["ai", "au", "oi"].includes(units[i - 1] + u);
    if (!finalDiphthong) vowelAt.push(i);
  });
  if (!vowelAt.length) return [w];
  const cuts = [0];
  for (let k = 1; k < vowelAt.length; k++) {
    const next = vowelAt[k];
    const gap = next - vowelAt[k - 1] - 1;
    let cut = next;
    if (gap === 1) cut = next - 1;
    else if (gap > 1) {
      const cluster = "rl".includes(units[next - 1]) && "bcdfgkpt".includes(units[next - 2]);
      cut = cluster ? next - 2 : next - 1;
    }
    cuts.push(cut);
  }
  return cuts.map((c, i) => units.slice(c, cuts[i + 1]).join(""));
}

const NUMBERS = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh"];

export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/\b(10|[0-9])\b/g, (n) => NUMBERS[Number(n)])
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Kata target yang terdengar, berurutan (longest common subsequence). */
function matchedWords(target: string[], heard: string[]): boolean[] {
  const n = target.length;
  const m = heard.length;
  const t = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      t[i][j] = target[i] === heard[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const hit = Array<boolean>(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (target[i] === heard[j]) {
      hit[i] = true;
      i++;
      j++;
    } else if (t[i + 1][j] >= t[i][j + 1]) i++;
    else j++;
  }
  return hit;
}

/** alternatives: tebakan pengenal suara. "eja" = bunyinya betul tapi masih terputus. */
export function judge(text: string, alternatives: string[], isSyllable = false): Verdict {
  const target = tokens(text);
  let best: Verdict = { status: "salah", hit: target.map(() => false), heard: alternatives[0] ?? "" };
  let bestScore = -1;
  for (const alt of alternatives) {
    const heard = tokens(alt);
    if (!heard.length) continue;
    if (target.length === 1) {
      const word = target[0];
      const lenient = isSyllable && heard.some((h) => h === word + "h" || h === word + word);
      if (heard.includes(word) || lenient) return { status: "benar", hit: [true], heard: alt };
      if (heard.length > 1 && heard.join("").endsWith(word)) {
        best = { status: "eja", hit: [false], heard: alt };
        bestScore = 1;
      }
    } else {
      const hit = matchedWords(target, heard);
      const score = hit.filter(Boolean).length / target.length;
      if (score > bestScore) {
        bestScore = score;
        const pass = score === 1 || (target.length >= 6 && score >= 0.83);
        best = { status: pass ? "benar" : "salah", hit, heard: alt };
      }
    }
  }
  return best;
}
