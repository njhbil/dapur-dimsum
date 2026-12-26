"use client";
import { useEffect, useState } from "react";
import type { Friend } from "@/lib/data";
import { Sound } from "@/lib/sound";
import { speak } from "@/lib/voice";
import { FriendCard, Stars } from "./art";

const COLORS = ["#e5533d", "#ffc61a", "#3f9d6b", "#6db7f2", "#ff9eb0"];

export default function Gift({ stars, friends, onAgain, onBack }: { stars: number; friends: Friend[]; onAgain: () => void; onBack: () => void }) {
  const [open, setOpen] = useState(false);
  const names = friends.map((f) => f.name).join(" dan ");
  const text = !stars
    ? "Ayo coba lagi!"
    : open
      ? `Teman baru: ${names}!`
      : friends.length
        ? "Buka hadiahnya!"
        : "Hebat!";

  useEffect(() => speak([text], 0.95), [text]);

  return (
    <section className="screen">
      <h1>{stars ? "Kukusan matang!" : "Sedikit lagi!"}</h1>
      <Stars count={stars} big />
      <p>{text}</p>
      {friends.length > 0 && (
        <button
          className={`giftbox${open ? " open" : ""}`}
          disabled={open}
          aria-label="Buka hadiah"
          onClick={() => {
            setOpen(true);
            Sound.fanfare();
          }}
        >
          <span className="lid" />
          <span className="pot" />
        </button>
      )}
      {open && (
        <>
          <div className="grid reveal">
            {friends.map((f) => (
              <FriendCard key={f.name} friend={f} />
            ))}
          </div>
          {Array.from({ length: 60 }, (_, i) => (
            <i
              key={i}
              className="confetti"
              aria-hidden="true"
              style={{
                left: `${(i * 37) % 100}vw`,
                background: COLORS[i % COLORS.length],
                animationDelay: `${(i % 10) / 22}s`,
                ["--drift" as string]: `${((i * 53) % 160) - 80}px`,
              }}
            />
          ))}
        </>
      )}
      <div className="row">
        <button className="btn" onClick={onAgain}>
          Main lagi
        </button>
        <button className="btn primary" onClick={onBack}>
          Ke peta
        </button>
      </div>
    </section>
  );
}
