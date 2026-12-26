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
type Results = ArrayLike<ArrayLike<{ transcript: string }>>;
type Recognizer = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onaudiostart: (() => void) | null;
  onresult: ((e: { results: Results }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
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
  network: "Pengenal suara Google tidak tersambung. Sementara, pendamping yang menilai.",
  "no-speech": "Belum kedengaran. Tekan lagi, bacanya agak keras.",
};

type Handlers = {
  maxMs: number;
  /** Mikrofon sudah benar-benar merekam. */
  onReady: () => void;
  isDone: (heard: string[]) => boolean;
  onHear: (text: string) => void;
  onFinish: (heard: string[]) => void;
  onError: (message: string, code?: string) => void;
};

/** release: tombol dilepas, anak sudah selesai bicara. */
export type Session = { release: () => void; cancel: () => void };

export function listen({ maxMs, onReady, isDone, onHear, onFinish, onError }: Handlers): Session | null {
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
  let afterRelease: ReturnType<typeof setTimeout> | undefined;
  let closed = false;

  const cancel = () => {
    if (closed) return;
    closed = true;
    clearTimeout(limit);
    clearTimeout(afterRelease);
    r.onaudiostart = r.onresult = r.onerror = r.onend = null;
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
  // stop() masih mengirim hasil terakhir lalu memanggil onend; batas waktu untuk jaga-jaga.
  const release = () => {
    if (closed) return;
    r.stop();
    afterRelease = setTimeout(finish, 1500);
  };
  r.onaudiostart = onReady;

  r.onresult = ({ results }) => {
    const all = Array.from(results);
    const best = all.map((x) => x[0].transcript).join(" ");
    const earlier = all.slice(0, -1).map((x) => x[0].transcript).join(" ");
    heard = [best, ...Array.from(all[all.length - 1]).map((a) => `${earlier} ${a.transcript}`)];
    if (isDone(heard)) return finish();
    onHear(best.trim());
  };
  r.onerror = ({ error }) => {
    if (error === "aborted") return;
    cancel();
    onError(ERRORS[error] ?? "Mikrofon sedang bermasalah. Coba tekan lagi.", error);
  };
  r.onend = finish;

  try {
    r.start();
  } catch {
    cancel();
    onError("Tunggu sebentar, lalu tekan lagi.");
    return null;
  }
  return { release, cancel };
}
