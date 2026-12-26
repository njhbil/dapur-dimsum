"use client";
import { useEffect, useRef, useState } from "react";
import { FRIENDS, LEVELS } from "@/lib/data";
import { judge, syllables, type Verdict } from "@/lib/logic";
import { Sound } from "@/lib/sound";
import { hush, listen, speak, type Session } from "@/lib/voice";
import { Dimsum, Icon, type Mood } from "./art";

const PRAISE = ["Hebat!", "Pintar sekali!", "Keren!", "Mantap!", "Wah, lancar!", "Momo bangga!", "Yeay, nyam nyam!", "Jago banget!"];

export type Round = { level: number; flash: boolean; items: string[] };

type Props = {
  round: Round;
  helper: boolean;
  onMiss: (word: string) => void;
  onMastered: (word: string) => void;
  onFinish: (ratio: number) => void;
  onBack: () => void;
};

export default function Play({ round, helper, onMiss, onMastered, onFinish, onBack }: Props) {
  const [index, setIndex] = useState(0);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState<boolean[]>([]); // true = terbaca benar
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [message, setMessage] = useState({ text: "", tone: "" });
  const [split, setSplit] = useState(false);
  const [concealed, setConcealed] = useState(false);
  const [peeks, setPeeks] = useState(0);
  const [listening, setListening] = useState(false);
  const [pokes, setPokes] = useState(0);
  const [unreachable, setUnreachable] = useState(false);

  const session = useRef<Session | null>(null);
  const points = useRef(0);
  const shownAt = useRef(0);

  const text = round.items[index];
  const level = LEVELS[round.level];
  const isSyllable = !round.flash && !!level.syllable;
  const finished = done.length > index;
  const buddy = FRIENDS[round.level];

  const say = (t: string, tone = "") => setMessage({ text: t, tone });

  // Tampil sekaligus dibacakan, untuk anak yang belum lancar membaca.
  function tell(t: string, tone: string) {
    say(t, tone);
    speak([t], 0.95);
  }

  function stopListening() {
    session.current?.cancel();
    session.current = null;
    setListening(false);
  }

  useEffect(() => {
    shownAt.current = Date.now();
    const ajakan = helper ? "Ayo baca!" : "Tahan, lalu baca!";
    say(ajakan);
    if (index === 0) speak([ajakan], 0.95);
  }, [index, helper]);

  // Baca Kilat: kata disembunyikan setelah sebentar.
  useEffect(() => {
    if (!round.flash || finished) return;
    setConcealed(false);
    const timer = setTimeout(() => setConcealed(true), 2500);
    return () => clearTimeout(timer);
  }, [index, peeks, round.flash, finished]);

  useEffect(
    () => () => {
      session.current?.cancel();
      hush();
    },
    [],
  );

  // Contoh cara baca: pelan per suku kata, lalu utuh.
  function teach() {
    stopListening();
    setSplit(true);
    setConcealed(false);
    const slow = !isSyllable && !text.includes(" ") ? syllables(text) : [];
    speak(slow, 0.6, () => speak([text], 0.85));
  }

  function complete(correct: boolean, t: string, tone: string) {
    setDone((d) => [...d, correct]);
    setConcealed(false);
    tell(t, tone);
  }

  function grade(result: Verdict) {
    if (finished) return;
    setVerdict(result);
    setConcealed(false);

    if (result.status === "benar") {
      const quick = (Date.now() - shownAt.current) / 1000 <= (round.flash ? 7 : level.fast);
      points.current += tries === 0 ? (quick ? 1 : 0.8) : tries === 1 ? 0.5 : 0.25;
      if (tries === 0 && quick) onMastered(text);
      Sound.correct();
      const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      complete(true, quick && tries === 0 ? `${praise} Cepat sekali!` : praise, "good");
      return;
    }

    const attempt = tries + 1;
    setTries(attempt);
    if (!text.includes(" ") && text.length > 2) onMiss(text);
    Sound.wrong();
    if (attempt >= 4) return complete(false, "Tidak apa-apa.", "retry");

    if (result.status === "eja") {
      setSplit(true);
      tell("Sambung jadi satu!", "retry");
    } else if (attempt === 1) {
      tell("Coba lagi!", "retry");
    } else {
      say("Tirukan ya!", "retry");
      teach();
    }
  }

  // Seperti pesan suara: tahan untuk bicara, lepas kalau sudah selesai.
  function press() {
    if (session.current) return;
    const end = () => {
      session.current = null;
      setListening(false);
    };
    session.current = listen({
      maxMs: text.includes(" ") ? 30000 : 10000,
      onReady: () => say("Ngomong! Lalu lepas."),
      isDone: (heard) => judge(text, heard, isSyllable).status === "benar",
      onHear: (t) => say(t),
      onFinish: (heard) => {
        end();
        grade(judge(text, heard, isSyllable));
      },
      onError: (t, code) => {
        if (code === "network") setUnreachable(true);
        end();
        say(t, "retry");
      },
    });
    if (session.current) {
      setListening(true);
      say("Tunggu...");
    }
  }

  function release() {
    if (!session.current) return;
    say("Sebentar...");
    session.current.release();
  }

  function byHelper(correct: boolean) {
    stopListening();
    grade({ status: correct ? "benar" : "salah", hit: [], heard: "" });
  }

  function next() {
    hush();
    if (index + 1 >= round.items.length) return onFinish(points.current / round.items.length);
    setIndex(index + 1);
    setTries(0);
    setVerdict(null);
    setSplit(false);
    setConcealed(false);
  }

  const wordClass = (i: number) =>
    !verdict ? "" : verdict.status === "benar" || verdict.hit[i] ? "ok" : "miss";
  const mood: Mood = finished && done[index] ? "senang" : tries ? "kaget" : "semangat";

  return (
    <section className="screen play">
      <header>
        <button className="btn small" onClick={onBack}>
          <Icon name="back" /> Peta
        </button>
        <h2>{round.flash ? "Baca Kilat" : level.name}</h2>
      </header>

      <ol className="steam" aria-label={`${done.filter(Boolean).length} kukusan terisi`}>
        {round.items.map((item, i) => (
          <li key={item} className={done[i] ? "full" : ""}>
            {done[i] && <Dimsum friend={FRIENDS[i % FRIENDS.length]} />}
          </li>
        ))}
      </ol>

      <div className="panel card">
        <div className={`word${text.length > 9 ? " long" : ""}${concealed ? " concealed" : ""}`}>
          {text.split(" ").map((part, i) => (
            <span key={`${part}-${i}`} className={wordClass(i)}>
              {part}{" "}
            </span>
          ))}
        </div>
        {concealed && (
          <button className="btn small" onClick={() => setPeeks((n) => n + 1)}>
            Lihat lagi
          </button>
        )}
        {split && (
          <div className="syllables">
            {text.split(" ").map((word, i) => (
              <span key={`${word}-${i}`}>
                {syllables(word).map((s, j) => (
                  <button key={`${s}-${j}`} type="button" onClick={() => speak([s], 0.7)}>
                    {s}
                  </button>
                ))}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="talk">
        <button
          type="button"
          className="buddy"
          aria-label={`Colek ${buddy.name}`}
          onClick={() => {
            if (listening) return;
            Sound.boing();
            setPokes((n) => n + 1);
          }}
        >
          <span key={pokes} className={pokes ? "squish" : ""}>
            <Dimsum friend={buddy} mood={mood} />
          </span>
        </button>
        <p className={`feedback ${message.tone}`} role="status">
          {message.text}
        </p>
      </div>

      {finished ? (
        <button className="btn primary next" onClick={next} autoFocus>
          Lanjut
        </button>
      ) : (
        <>
          <div className="row">
            <button className="btn" onClick={() => setSplit(true)}>
              <Icon name="split" /> Penggal
            </button>
            <button className={`mic${listening ? " listening" : ""}`} aria-label="Tahan lalu baca" aria-pressed={listening}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                press();
              }}
              onPointerUp={release}
              onPointerCancel={release}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if ((e.key === " " || e.key === "Enter") && !e.repeat) press();
              }}
              onKeyUp={(e) => {
                if (e.key === " " || e.key === "Enter") release();
              }}
            >
              <Icon name="mic" />
            </button>
            <button className="btn" onClick={teach}>
              <Icon name="sound" /> Caranya
            </button>
          </div>
          {(helper || unreachable) && (
            <div className="row">
              <button className="btn" onClick={() => byHelper(false)}>
                Belum tepat
              </button>
              <button className="btn green" onClick={() => byHelper(true)}>
                Sudah benar
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
