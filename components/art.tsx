"use client";
import { useState, type ReactNode } from "react";
import type { Friend, Kind } from "@/lib/data";
import { Sound } from "@/lib/sound";

const INK = "#3b2418";
export type Mood = "senang" | "kaget" | "semangat";

const BODIES: Record<Kind, (c: string) => ReactNode> = {
  bakpao: (c) => (
    <>
      <path d="M14 82C8 48 32 24 60 24s52 24 46 58c-3 17-22 22-46 22S17 99 14 82Z" fill={c} />
      <path d="M60 24c-3 9-10 15-19 18M60 24c3 9 10 15 19 18M60 24v17" fill="none" />
    </>
  ),
  siomay: (c) => (
    <>
      <path d="M20 48c-9 30-7 55 40 55s49-25 40-55c-7 7-13-5-20 1s-13-6-20 0-13-6-20 0-13-8-20-1Z" fill={c} />
      <ellipse cx="60" cy="42" rx="30" ry="12" fill="#f7a072" />
      <g fill="#f2622e" stroke="none">
        <circle cx="50" cy="38" r="6" />
        <circle cx="62" cy="35" r="7" />
        <circle cx="72" cy="40" r="5" />
      </g>
    </>
  ),
  hakau: (c) => (
    <>
      <path d="M10 90C10 52 34 32 60 32s50 20 50 58c-14 16-86 16-100 0Z" fill={c} />
      <path d="M36 40l8 14M52 33l4 16M68 33l-4 16M84 40l-8 14" fill="none" />
    </>
  ),
  onde: (c) => (
    <>
      <circle cx="60" cy="68" r="42" fill={c} />
      <g fill="#fff4d6" stroke="none">
        {[[40, 42], [62, 34], [83, 46], [28, 66], [94, 72], [44, 99], [76, 100]].map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="4" ry="2.5" />
        ))}
      </g>
    </>
  ),
  lumpia: (c) => (
    <>
      <rect x="10" y="44" width="100" height="56" rx="24" fill={c} />
      <path d="M28 46c10 10 10 42 0 52M92 46c-10 10-10 42 0 52" fill="none" />
    </>
  ),
  mochi: (c) => (
    <path d="M8 92c0-12 12-12 16-30 5-22 19-32 36-32s31 10 36 32c4 18 16 18 16 30s-28 12-52 12S8 104 8 92Z" fill={c} />
  ),
};

const MOUTHS: Record<Mood, ReactNode> = {
  senang: <path d="M50 80q10 11 20 0Z" fill="#c8402f" />,
  kaget: <ellipse cx="60" cy="83" rx="6" ry="7" fill="#c8402f" />,
  semangat: <path d="M52 82q8 6 16 0" fill="none" />,
};

export function Dimsum({ friend, mood = "senang", locked = false }: { friend: Friend; mood?: Mood; locked?: boolean }) {
  return (
    <svg viewBox="0 0 120 112" aria-hidden="true" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      {BODIES[friend.kind](locked ? "#cdbfae" : friend.color)}
      {locked ? (
        <path d="M51 66c0-12 18-12 18-1 0 8-9 7-9 15M60 90v1" fill="none" strokeWidth="5" />
      ) : (
        <>
          <g fill={INK} stroke="none">
            <ellipse cx="44" cy="69" rx="5.5" ry="7" />
            <ellipse cx="76" cy="69" rx="5.5" ry="7" />
          </g>
          <g fill="#fff" stroke="none">
            <circle cx="46" cy="66" r="2.2" />
            <circle cx="78" cy="66" r="2.2" />
          </g>
          <g fill="#ff6f61" opacity=".45" stroke="none">
            <ellipse cx="33" cy="81" rx="7" ry="4.5" />
            <ellipse cx="87" cy="81" rx="7" ry="4.5" />
          </g>
          {MOUTHS[mood]}
          {friend.crown && <path d="M40 30V6l10 11 10-15 10 15 10-11v24Z" fill="#ffe14d" />}
        </>
      )}
    </svg>
  );
}

const ICONS = {
  mic: <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" /></>,
  sound: <path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />,
  music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  split: <><path d="M4 12h6M14 12h6" /><circle cx="7" cy="6" r="2" /><circle cx="17" cy="18" r="2" /></>,
  star: <path d="m12 2 3 6.3 7 1-5 4.8 1.2 6.9-6.2-3.3-6.2 3.3L7 14.100 2 9.300l7-1z" />,
};

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

export function Stars({ count, big = false }: { count: number; big?: boolean }) {
  return (
    <span className={big ? "stars big" : "stars"} role="img" aria-label={`${count} dari 3 bintang`}>
      {[1, 2, 3].map((n) => (
        <i key={n} className={n <= count ? "lit" : ""}>
          <Icon name="star" />
        </i>
      ))}
    </span>
  );
}

export function FriendCard({ friend, locked = false }: { friend: Friend; locked?: boolean }) {
  const [squeezes, setSqueezes] = useState(0);
  return (
    <button
      type="button"
      className="friend"
      disabled={locked}
      onClick={() => {
        Sound.squish();
        setSqueezes((n) => n + 1);
      }}
    >
      <span key={squeezes} className={squeezes ? "squish" : ""}>
        <Dimsum friend={friend} locked={locked} />
      </span>
      <b>{locked ? "Belum ketemu" : friend.name}</b>
    </button>
  );
}
