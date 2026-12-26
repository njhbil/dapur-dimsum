"use client";
import { useEffect, useState, type FormEvent } from "react";
import { Dimsum, FriendCard, Icon, Stars } from "@/components/art";
import Gift from "@/components/Gift";
import Play, { type Round } from "@/components/Play";
import { FRIENDS, LEVELS, type Friend } from "@/lib/data";
import { Sound } from "@/lib/sound";
import { lastName, loadPlayer, savePlayer, type Player } from "@/lib/store";
import { canListen } from "@/lib/voice";

const PER_ROUND = 8;
const shuffle = <T,>(list: T[]) =>
  list.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((p) => p[1]);

type Screen =
  | { at: "login" }
  | { at: "map" }
  | { at: "shelf" }
  | { at: "play"; round: Round; key: number }
  | { at: "gift"; round: Round; stars: number; friends: Friend[] };

export default function Home() {
  const [screen, setScreen] = useState<Screen>({ at: "login" });
  const [player, setPlayer] = useState<Player | null>(null);
  const [name, setName] = useState("");
  const [music, setMusic] = useState(true);

  useEffect(() => setName(lastName()), []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.at]);
  useEffect(() => {
    if (player) savePlayer(player);
  }, [player]);

  const toMap = () => setScreen({ at: "map" });

  function login(event: FormEvent) {
    event.preventDefault();
    const clean = name.trim().slice(0, 14);
    if (!clean) return;
    setPlayer(loadPlayer(clean, !canListen()));
    Sound.start();
    toMap();
  }

  function start(level: number, flash = false) {
    if (!player) return;
    let items: string[];
    if (flash) {
      const pool = LEVELS.slice(1, Math.max(2, Math.min(player.stars.length, 4))).flatMap((l) => l.items);
      items = [...new Set([...shuffle(player.missed).slice(0, 4), ...shuffle(pool)])].slice(0, PER_ROUND);
    } else items = shuffle(LEVELS[level].items).slice(0, PER_ROUND);
    setScreen({ at: "play", round: { level, flash, items }, key: Date.now() });
  }

  function finish(round: Round, ratio: number) {
    if (!player) return;
    const stars = ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.4 ? 1 : 0;
    const best = [...player.stars];
    let gifts = 0;
    if (!round.flash && stars > 0) {
      const before = best[round.level] ?? 0;
      if (before === 0) gifts++;
      if (stars === 3 && before < 3) gifts++;
      best[round.level] = Math.max(before, stars);
    } else if (round.flash && stars === 3) gifts = 1;
    const friends = FRIENDS.slice(player.friends, player.friends + gifts);
    setPlayer({ ...player, stars: best, friends: player.friends + friends.length });
    Sound.fanfare();
    setScreen({ at: "gift", round, stars, friends });
  }

  const unlocked = player?.stars.length ?? 0;

  return (
    <main>
      <button
        id="music"
        className="btn small"
        aria-pressed={music}
        onClick={() => {
          Sound.start();
          setMusic(Sound.toggle());
        }}
      >
        <Icon name="music" /> {music ? "Musik nyala" : "Musik mati"}
      </button>

      {screen.at === "login" && (
        <section className="screen">
          <div className="hero" aria-hidden="true">
            {[1, 0, 2].map((i) => (
              <span key={i}>
                <Dimsum friend={FRIENDS[i]} />
              </span>
            ))}
          </div>
          <h1>Dapur Dimsum</h1>
          <p>Latihan membaca lancar, dari mengeja sampai satu kalimat utuh.</p>
          <form className="panel login" onSubmit={login}>
            <label htmlFor="name">Siapa namamu?</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={14} autoComplete="off" placeholder="Tulis namamu" required />
            <button className="btn primary">Masuk dapur</button>
          </form>
        </section>
      )}

      {screen.at === "map" && player && (
        <section className="screen">
          <h1>Halo, {player.name}!</h1>
          <div className="row">
            <button className="btn" onClick={() => setScreen({ at: "shelf" })}>
              Teman slimeku
            </button>
            <button className="btn" onClick={() => setScreen({ at: "login" })}>
              Ganti nama
            </button>
          </div>
          <div className="path">
            {LEVELS.map((level, i) => {
              const open = i <= unlocked;
              return (
                <button key={level.name} className={`steamer${i === unlocked ? " current" : ""}`} disabled={!open} onClick={() => start(i)}>
                  <span className="basket">
                    <Dimsum friend={FRIENDS[i]} locked={!open} />
                  </span>
                  <span className="label">
                    <b>
                      {i + 1}. {level.name}
                    </b>
                    <small>{open ? level.hint : "Selesaikan level sebelumnya"}</small>
                    <Stars count={player.stars[i] ?? 0} />
                  </span>
                </button>
              );
            })}
          </div>
          <button className="btn primary" disabled={unlocked < 1} onClick={() => start(Math.min(unlocked, LEVELS.length - 1), true)}>
            Baca Kilat
          </button>
          <p>{unlocked < 1 ? "Terbuka setelah level 1" : "Kata muncul sebentar, lalu sembunyi"}</p>
          <label className="helper">
            <input type="checkbox" checked={player.helper} onChange={(e) => setPlayer({ ...player, helper: e.target.checked })} />
            <span>
              <b>Mode pendamping</b> Orang dewasa yang menilai, kalau mikrofon salah dengar.
            </span>
          </label>
        </section>
      )}

      {screen.at === "play" && player && (
        <Play
          key={screen.key}
          round={screen.round}
          helper={player.helper}
          onBack={toMap}
          onFinish={(ratio) => finish(screen.round, ratio)}
          onMiss={(word) => setPlayer((p) => p && { ...p, missed: [...p.missed.filter((w) => w !== word), word].slice(-20) })}
          onMastered={(word) => setPlayer((p) => p && { ...p, missed: p.missed.filter((w) => w !== word) })}
        />
      )}

      {screen.at === "gift" && (
        <Gift stars={screen.stars} friends={screen.friends} onBack={toMap} onAgain={() => start(screen.round.level, screen.round.flash)} />
      )}

      {screen.at === "shelf" && player && (
        <section className="screen">
          <h1>Teman slimeku</h1>
          <p>
            {player.friends} dari {FRIENDS.length} teman. Tekan untuk memencet slime!
          </p>
          <div className="grid">
            {FRIENDS.map((f, i) => (
              <FriendCard key={f.name} friend={f} locked={i >= player.friends} />
            ))}
          </div>
          <button className="btn primary" onClick={toMap}>
            Ke peta
          </button>
        </section>
      )}
    </main>
  );
}
