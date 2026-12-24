"use client";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";

const rooms = [
  { name: "Living spaces", blind: "Zebra", slug: "zebra-blinds" },
  { name: "Bedrooms", blind: "Roman", slug: "roman-blinds" },
  { name: "Workspaces", blind: "Roller", slug: "roller-blinds" },
  { name: "Hospitality", blind: "Wooden", slug: "wooden-blinds" },
];
const SLATS = 12;
const SECONDS = 5; // how long each room stays on screen
const photo = (i: number) => ({
  backgroundImage: `url(/images/room-${i + 1}.webp)`,
});

export default function RoomStage() {
  // [current, previous]: the old room stays behind while the slats turn
  const [[active, prev], setRoom] = useState([0, 0]);
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [visible, setVisible] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const room = rooms[active];

  const pick = (i: number) => setRoom((r) => (r[0] === i ? r : [i, r[0]]));
  const step = (d: number) => pick((active + d + rooms.length) % rooms.length);

  const paused = hover || stopped || !visible;

  // only play while the section is on screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(stage.current!);
    return () => io.disconnect();
  }, []);

  // the sunlight follows the pointer
  const sun = (e: PointerEvent) => {
    const el = stage.current!;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <section aria-label="Blinds by room" className="bg-cocoa-deep text-ivory">
      <div
        ref={stage}
        onPointerMove={sun}
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          const dx = startX.current === null ? 0 : e.clientX - startX.current;
          startX.current = null;
          if (e.pointerType === "touch" && Math.abs(dx) > 50)
            step(dx < 0 ? 1 : -1);
        }}
        className="relative h-[70svh] touch-pan-y overflow-hidden md:h-svh"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={photo(prev)}
        />

        {/* each slat carries one slice of the new room and turns into place */}
        <div
          key={active}
          aria-hidden
          className="room-settle absolute inset-0 [perspective:1400px]"
        >
          {Array.from({ length: SLATS }, (_, i) => (
            <div
              key={i}
              className="room-slat absolute inset-x-0 overflow-hidden"
              style={
                {
                  top: `${(i * 100) / SLATS}%`,
                  height: `calc(${100 / SLATS}% + 1px)`, // 1px overlap hides seams
                  "--d": `${i * 60}ms`,
                } as CSSProperties
              }
            >
              <div
                className="absolute inset-x-0 bg-cover bg-center"
                style={{
                  ...photo(active),
                  top: `calc((100% - 1px) * ${-i})`,
                  height: `calc((100% - 1px) * ${SLATS})`,
                }}
              />
            </div>
          ))}
        </div>

        <div className="beam pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

        <div
          key={room.slug}
          className="enter absolute inset-x-5 bottom-6 md:inset-x-16 md:bottom-10"
        >
          <h2 className="font-display text-6xl leading-none drop-shadow-lg md:text-[9rem]">
            {room.name}
          </h2>
          <Link
            href={`/shop/${room.slug}`}
            onPointerDown={(e) => e.stopPropagation()}
            className="btn mt-5 text-sm"
          >
            Shop {room.blind.toLowerCase()} blinds
          </Link>
        </div>

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setStopped((v) => !v)}
          aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
          className="absolute right-5 top-5 grid size-11 cursor-pointer place-items-center rounded-full bg-black/45 backdrop-blur motion-reduce:hidden md:right-16 md:top-24"
        >
          {stopped ? <Play className="size-4" /> : <Pause className="size-4" />}
        </button>
      </div>

      <div
        className="grid grid-cols-2 md:grid-cols-4"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setHover(true)}
        onBlur={() => setHover(false)}
      >
        {rooms.map((r, i) => (
          <button
            key={r.slug}
            type="button"
            aria-pressed={i === active}
            onClick={() => pick(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
            className="group relative h-24 cursor-pointer overflow-hidden text-left md:h-32"
          >
            <span
              className="zoom absolute inset-0 bg-cover bg-center"
              style={photo(i)}
            />
            <span
              className={`absolute inset-0 transition-colors duration-500 ${i === active ? "bg-black/20" : "bg-black/65"}`}
            />
            {i === active && (
              // the timer bar: when it fills, the next room comes in
              <span
                className="room-timer absolute inset-x-0 top-0 h-1 origin-left bg-gold"
                style={{
                  animationDuration: `${SECONDS}s`,
                  animationPlayState: paused ? "paused" : "running",
                }}
                onAnimationEnd={() => step(1)}
              />
            )}
            <span className="absolute bottom-3 left-4 font-display text-2xl md:text-3xl">
              {r.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
