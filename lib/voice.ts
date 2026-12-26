import { Sound } from "./sound";

/** Membacakan potongan teks berurutan dengan suara Indonesia bila ada. */
export function speak(parts: string[], rate: number, after?: () => void) {
  if (!parts.length || !("speechSynthesis" in window)) return after?.();
  speechSynthesis.cancel();
  Sound.duck(true);
  const voice = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").startsWith("id"));
  parts.forEach((part, i) => {
    const u = new SpeechSynthesisUtterance(part);
    u.lang = "id-ID";
    u.rate = rate;
    u.pitch = 1.15;
    if (voice) u.voice = voice;
    if (i === parts.length - 1)
      u.onend = u.onerror = () => {
        Sound.duck(false);
        after?.();
      };
    speechSynthesis.speak(u);
  });
}

export function hush() {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  Sound.duck(false);
}

// Tipe minimal untuk Web Speech API (belum ada di lib DOM TypeScript).
type Results = ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
type Recognizer = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: Results }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
};
type RecognizerClass = new () => Recognizer;

function getRecognition(): RecognizerClass | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognizerClass; webkitSpeechRecognition?: RecognizerClass };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export const canListen = () => typeof window !== "undefined" && !!getRecognition();

const ERRORS: Record<string, string> = {
  "not-allowed": "Mikrofon belum diizinkan. Klik ikon di sebelah alamat web, lalu izinkan mikrofon.",
  "audio-capture": "Mikrofon tidak ketemu. Cek mikrofonnya ya.",
  network: 'Butuh internet untuk mendengar. Cek sambungannya, atau nyalakan "Mode pendamping".',
  "no-speech": "Belum kedengaran. Tekan lagi, bacanya agak keras.",
};

type Handlers = {
  maxMs: number;
  /** Lama hening sebelum jawaban dinilai. */
  quietMs: number;
  isDone: (heard: string[]) => boolean;
  onHear: (text: string) => void;
  onFinish: (heard: string[]) => void;
  onError: (message: string) => void;
};

export type Session = { finish: () => void; cancel: () => void };

export function listen({ maxMs, quietMs, isDone, onHear, onFinish, onError }: Handlers): Session | null {
  const Recognition = getRecognition();
  if (!Recognition) {
    onError('Browser ini belum bisa mendengar. Buka di Google Chrome, atau nyalakan "Mode pendamping".');
    return null;
  }
  hush();
  Sound.duck(true);
  const r = new Recognition();
  r.lang = "id-ID";
  r.continuous = true;
  r.interimResults = true;
  r.maxAlternatives = 5;

  let heard: string[] = [];
  let silence: ReturnType<typeof setTimeout> | undefined;
  let closed = false;

  const cancel = () => {
    if (closed) return;
    closed = true;
    clearTimeout(limit);
    clearTimeout(silence);
    r.onresult = r.onerror = r.onend = null;
    r.abort();
    Sound.duck(false);
  };
  const finish = () => {
    if (closed) return;
    cancel();
    if (heard.length) onFinish(heard);
    else onError(ERRORS["no-speech"]);
  };
  const limit = setTimeout(finish, maxMs);

  r.onresult = ({ results }) => {
    const all = Array.from(results);
    const best = all.map((x) => x[0].transcript).join(" ");
    const earlier = all.slice(0, -1).map((x) => x[0].transcript).join(" ");
    heard = [best, ...Array.from(all[all.length - 1]).map((a) => `${earlier} ${a.transcript}`)];
    if (isDone(heard)) return finish();
    onHear(best.trim());
    clearTimeout(silence);
    // Pengenal suara sudah yakin dengan hasilnya: tidak perlu menunggu selama itu.
    silence = setTimeout(finish, all[all.length - 1].isFinal ? quietMs / 2 : quietMs);
  };
  r.onerror = ({ error }) => {
    if (error === "aborted") return;
    cancel();
    onError(ERRORS[error] ?? "Mikrofon sedang bermasalah. Coba tekan lagi.");
  };
  r.onend = finish;

  try {
    r.start();
  } catch {
    cancel();
    onError("Tunggu sebentar, lalu tekan lagi.");
    return null;
  }
  return { finish, cancel };
}
