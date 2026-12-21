"use client";
import { useEffect, useRef, useState } from "react";
const work = [
  ["project-1", "Homes"],
  ["room-1", "Living spaces"],
  ["project-2", "Homes"],
  ["room-2", "Bedrooms"],
  ["project-3", "Homes"],
  ["room-3", "Workspaces"],
  ["project-4", "Homes"],
  ["room-4", "Hospitality"],
  ["project-5", "Homes"],
  ["project-6", "Homes"],
];
function Tile({
  img,
  t,
  tall,
  delay,
  onOpen,
}: {
  img: string;
  t: string;
  tall: boolean;
  delay: number;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const pic = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (pic.current?.complete) setLoaded(true);
    const el = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <button
      ref={ref}
      onClick={onOpen}
      aria-label={`Enlarge ${t} photo`}
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
      className={`tile card relative mb-5 block w-full break-inside-avoid overflow-hidden ${tall ? "aspect-[3/4]" : "aspect-square"} ${seen && loaded ? "shown" : ""}`}
    >
      {!loaded && <span className="shimmer absolute inset-0" />}
      <span className="curtain absolute inset-0 block">
        <span className="para absolute -inset-y-[8%] inset-x-0 block">
          <img
            ref={pic}
            src={`/images/${img}.webp`}
            alt={t}
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            className="size-full object-cover"
          />
        </span>
      </span>
      <span className="caption absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 p-5 text-left font-display text-2xl text-ivory">
        {t}
      </span>
    </button>
  );
}
export default function Gallery() {
  const [tag, setTag] = useState("All");
  const [at, setAt] = useState(0);
  const box = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = () => {
      raf = 0;
      const g = grid.current!.getBoundingClientRect();
      bar.current!.style.scale = `${Math.min(1, Math.max(0, (innerHeight - g.top) / g.height))} 1`;
      if (!calm)
        grid.current!.querySelectorAll<HTMLElement>(".para").forEach((el) => {
          const r = el.parentElement!.getBoundingClientRect();
          const k = Math.max(
            -1,
            Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight),
          );
          el.style.translate = `0 ${(-k * 6).toFixed(2)}%`;
        });
    };
    const on = () => {
      raf ||= requestAnimationFrame(paint);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [tag]);
  const list = work.filter((w) => tag === "All" || w[1] === tag);
  const step = (d: number) => setAt((at + d + list.length) % list.length);
  return (
    <>
      <div className="mb-10 flex flex-wrap gap-2">
        {["All", ...new Set(work.map((w) => w[1]))].map((t) => (
          <button
            key={t}
            aria-pressed={tag === t}
            onClick={() => {
              setTag(t);
              setAt(0);
            }}
            className={`lift rounded-full border border-forest px-5 py-2 text-sm ${tag === t ? "bg-forest text-ivory" : ""}`}
          >
            {t}
          </button>
        ))}
      </div>
      <div
        ref={bar}
        aria-hidden
        className="fixed inset-x-0 bottom-0 z-30 h-1 origin-left scale-x-0 bg-accent"
      />
      <div ref={grid} className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {list.map(([img, t], i) => (
          <Tile
            key={`${tag}-${img}`}
            img={img}
            t={t}
            tall={i % 3 !== 1}
            delay={(i % 3) * 140}
            onOpen={() => {
              setAt(i);
              box.current?.showModal();
            }}
          />
        ))}
      </div>
      <dialog
        ref={box}
        aria-label="Photo viewer"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        className="m-auto bg-transparent text-center text-ivory backdrop:bg-black/90"
      >
        {list[at] && (
          <img
            key={list[at][0]}
            src={`/images/${list[at][0]}.webp`}
            alt={list[at][1]}
            className="enter max-h-[75svh] max-w-[90vw]"
          />
        )}
        <div className="mt-4 flex justify-center gap-3">
          <button className="btn" onClick={() => step(-1)}>
            Previous
          </button>
          <button className="btn" onClick={() => box.current?.close()}>
            Close
          </button>
          <button className="btn" onClick={() => step(1)}>
            Next
          </button>
        </div>
      </dialog>
    </>
  );
}
