"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  CSSProperties,
  ReactNode,
} from "react";
import Link from "next/link";
import Split from "./Split";
import AddToCart from "./AddToCart";
import { products } from "../lib/products";

const CUR = "$"; // placeholder currency and prices

/* shapes that have a drawn fallback in the CSS and a label icon */
type Base =
  | "venetian"
  | "wood"
  | "sheer"
  | "roller"
  | "zebra"
  | "honeycomb"
  | "vertical";
type Colour = { name: string; hex: string };

const c = (name: string, hex: string): Colour => ({ name, hex });
const NEUTRAL = [c("Ivory", "#e6dfcc"), c("Stone", "#a7a298"), c("Charcoal", "#3b3c3f")];
const WOODS = [c("Natural", "#b98a56"), c("Walnut", "#5c3a24"), c("Ebony", "#2e241e")];

/* kind must match the file name: /showroom/blind-{kind}.webp
   the FIRST colour is the one shown in the photo */
const make = (
  kind: string,
  like: Base,
  label: string,
  name: string,
  base: number,
  colours: Colour[] = NEUTRAL,
) => ({ kind, like, label, name, base, colours });

const P = [
  make("venetian", "venetian", "Venetian", "Aluminium Venetian", 89, [c("Chalk", "#e9e7e1"), c("Graphite", "#4a4d52"), c("Brass", "#b08d4f")]),
  make("wood", "wood", "Wooden", "Wooden Venetian", 149, [c("Oak", "#b98a56"), c("Walnut", "#5c3a24"), c("Painted White", "#eeeae0")]),
  make("sheer", "sheer", "Sheer", "Sheer Blind", 129, [c("Ivory Mist", "#e8e2d4"), c("Sand", "#cdbfa6"), c("Grey Haze", "#b9b7b0")]),
  make("roller", "roller", "Roller", "Roller Blind", 69, [c("Linen", "#d8ccb4"), c("Sage", "#8d9b83"), c("Ink", "#27354a")]),
  make("zebra", "zebra", "Zebra", "Day & Night", 119, [c("Pearl", "#dedbd3"), c("Taupe", "#8f8172"), c("Charcoal", "#3b3c3f")]),
  make("honeycomb", "honeycomb", "Honeycomb", "Honeycomb Blind", 139, [c("Champagne", "#e2c9a2"), c("Pearl", "#e6e1d6"), c("Mocha", "#8a6f56")]),
  make("vertical", "vertical", "Vertical", "Vertical Blind", 99, [c("Ivory", "#e6dfcc"), c("Stone", "#a7a298"), c("Navy", "#263252")]),
  make("roman", "honeycomb", "Roman", "Roman Blind", 129),
  make("pleated", "honeycomb", "Pleated", "Pleated Blind", 99),
  make("sheerHorizontal", "sheer", "Sheer Horizontal", "Sheer Horizontal Blind", 149),
  make("dualRoller", "roller", "Dual Roller", "Dual Roller Blind", 119),
  make("blackout", "roller", "Blackout", "Blackout Blind", 89, [c("Mushroom", "#9d8268"), c("Slate", "#59616b"), c("Charcoal", "#3b3c3f")]),
  make("motorisedRoller", "roller", "Motorised", "Motorised Roller Blind", 199),
  make("bamboo", "wood", "Bamboo", "Bamboo Blind", 119, WOODS),
  make("panelTrack", "vertical", "Panel Track", "Panel Track Blind", 159),
  make("perfectFit", "venetian", "Perfect Fit", "Perfect Fit Blind", 109),
  make("skylight", "honeycomb", "Skylight", "Skylight Blind", 109),
  make("outdoorVenetian", "venetian", "Outdoor Venetian", "Outdoor Venetian Blind", 179),
  make("outdoorSolar", "roller", "Outdoor Solar", "Outdoor Solar Screen", 169, [c("Charcoal", "#55575a"), c("Bronze", "#5e4a36"), c("Black", "#222325")]),
];

const RATIO = 2.3; // panel height / width
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const isLight = (hex: string) => {
  const v = parseInt(hex.slice(1), 16);
  return ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.6 + (v & 255) * 0.1) / 255 > 0.82;
};

/* small line icons for the labels under each blind */
const ico = (children: ReactNode) => (
  <svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const ICONS: Record<Base, ReactNode> = {
  venetian: ico(<path d="M4 6h20M6 10h16M8 14h12M9 18h10M10 22h8" />),
  wood: ico(<path d="M4 6h20M4 10.5h20M4 15h20M4 19.5h20M4 24h20" />),
  sheer: ico(
    <>
      <rect x="5" y="5" width="8" height="18" rx="1" />
      <rect x="15" y="5" width="8" height="18" rx="1" />
    </>,
  ),
  roller: ico(<rect x="6" y="6" width="16" height="16" rx="2" />),
  zebra: ico(
    <>
      <rect x="6" y="5" width="16" height="4" rx="1.5" />
      <rect x="6" y="11" width="16" height="4" rx="1.5" />
      <rect x="6" y="17" width="16" height="4" rx="1.5" />
    </>,
  ),
  honeycomb: ico(
    <path d="M14 4l4 2.3v4.6L14 13.2 10 10.9V6.3zM9 12l4 2.3v4.6L9 21.2 5 18.9v-4.6zM19 12l4 2.3v4.6L19 21.2l-4-2.3v-4.6z" />,
  ),
  vertical: ico(<path d="M6 5v18M11 5v18M16 5v18M21 5v18" />),
};

/* drawn blind, only used if a photo fails to load */
function Blind({ kind, colour }: { kind: Base; colour: Colour }) {
  const count = { wood: 14, venetian: 22, honeycomb: 5, vertical: 10, sheer: 0, roller: 0, zebra: 0 }[kind];
  return (
    <div className={`bs-blind bs-${kind}`} style={{ "--c": colour.hex } as CSSProperties}>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ "--i": i } as CSSProperties} />
      ))}
    </div>
  );
}

/* product page for a showroom blind */
const SLUGS: Record<string, string> = { wood: "wooden-blinds", motorisedRoller: "motorised-blinds" };
const productFor = (kind: string) => {
  const slug = SLUGS[kind] ?? `${kind.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}-blinds`;
  return products.find((x) => x.slug === slug)!;
};

export default function BlindsShowroom() {
  const n = P.length;
  const [sel, setSel] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState(() => P.map(() => 0));
  const [missing, setMissing] = useState<Record<string, boolean>>({});
  const [box, setBox] = useState({ w: 1000, h: 520 });

  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const live = useRef(false);
  const swipe = useRef<number | null>(null);

  /* layout maths, in px */
  const small = box.w < 640;
  const per = small ? 4 : 7;
  const pages = Math.ceil(n / per);
  const curPage = Math.min(page, pages - 1);
  const wRest = clamp(box.w * (small ? 0.14 : 0.068), 38, 128);
  const hRest = wRest * RATIO;
  const gap = small ? box.w * 0.21 : clamp(box.w * 0.098, 58, 175);
  const wSel = Math.min(clamp(box.w * (small ? 0.5 : 0.26), 140, 270), (box.h - 50) / RATIO);
  const zoom = wSel / wRest;
  const restX = (i: number) => {
    const itsPage = Math.floor(i / per);
    const onPage = Math.min(per, n - itsPage * per);
    return ((i % per) - (onPage - 1) / 2) * gap + (itsPage - curPage) * box.w;
  };

  /* arrows: change page in the row, change blind when zoomed */
  const go = useCallback(
    (dir: number) => {
      if (sel === null) {
        setHover(null);
        setPage((curPage + dir + pages) % pages);
      } else {
        const next = (sel + dir + n) % n;
        setSel(next);
        setPage(Math.floor(next / per));
      }
    },
    [sel, curPage, pages, n, per],
  );

  useEffect(() => {
    const el = stage.current!;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (live.current = e.isIntersecting), { threshold: 0.25 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!live.current) return;
      if (e.key === "Escape") setSel(null);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [go]);

  const p = sel === null ? null : P[sel];

  const pill =
    "inline-flex cursor-pointer items-center gap-3 rounded-full border border-gold/55 bg-[#1c130d]/25 px-6 py-3.5 text-sm backdrop-blur transition duration-500 hover:border-gold hover:bg-gold/20";
  const arrow =
    "absolute top-[36%] z-[3] grid size-12 cursor-pointer place-items-center rounded-full border border-gold/55 bg-[#2a1c13]/40 text-[#f1e6d4] backdrop-blur transition duration-300 hover:border-gold hover:bg-gold/20 max-sm:bottom-[4%] max-sm:top-auto max-sm:size-10";

  return (
    <section
      ref={root}
      id="showroom"
      aria-label="Blinds showroom"
      className="relative isolate overflow-hidden bg-cocoa pb-8 pt-12 text-[#f6efe4] md:pb-14 md:pt-24 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-[#ffd38a] motion-reduce:[&_*]:!transition-none motion-reduce:[&_*]:!animate-none"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(#1c130d99,#1c130d00 40%,#1c130d66),url(/showroom/showroom-bg.webp) center/cover no-repeat,radial-gradient(ellipse 60% 55% at 78% 20%,#b8814a66,#0000 70%),radial-gradient(ellipse 40% 60% at 8% 30%,#c58b5555,#0000 70%),linear-gradient(#4a3425,#2f2118 70%,#3d2b1e)",
        }}
      />

      <header className="wrap mb-6 flex flex-col items-center gap-3.5 text-center md:mb-12">
        <p className="flex items-center gap-4 text-[0.66rem] uppercase tracking-[0.32em] text-gold md:text-xs">
          <i className="h-px w-7 bg-gold/70 md:w-14" />
          Explore our range
          <i className="h-px w-7 bg-gold/70 md:w-14" />
        </p>
        <Split
          text="Try a Blind on the Window."
          accent="Window."
          className="font-display text-[length:clamp(2.3rem,5.4vw,4.6rem)] leading-[1.04] tracking-tight text-balance"
        />
        <p className="max-w-[44ch] text-[0.95rem] opacity-85 md:text-lg">
          Choose a style, pick a colour, then see it up close.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          {p && (
            <button className={pill} onClick={() => setSel(null)}>
              Close
            </button>
          )}
          <Link className={pill} href={p ? `/shop/${productFor(p.kind).slug}` : "/shop"}>
            {p ? "View Product" : "View Products"}
          </Link>
        </div>
      </header>

      <div
        ref={stage}
        data-up
        className="relative h-[clamp(360px,36vw,560px)] touch-pan-y select-none"
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => {
          if (swipe.current !== null && Math.abs(e.clientX - swipe.current) > 60)
            go(e.clientX < swipe.current ? 1 : -1);
          swipe.current = null;
        }}
      >
        <div className="pointer-events-none absolute inset-x-0 -top-[10%] bottom-0 bg-[radial-gradient(ellipse_34%_60%_at_50%_42%,#ffc47a2e,#0000_72%)]" />
        <div
          className={`absolute inset-x-[9%] top-3.5 z-[2] h-[9px] rounded-[5px] bg-[linear-gradient(#fff6e6,#9b9488_45%,#e9e2d4)] shadow-[0_0_26px_#ffcf8a66,0_8px_14px_-6px_#0009] transition-opacity duration-500 ${sel !== null ? "opacity-0" : ""}`}
        />
        {P.map((b, i) => {
          let x = restX(i),
            turn = 22,
            s = 1,
            seen = Math.floor(i / per) === curPage,
            state: "rest" | "front" | "back" = "rest";
          if (sel !== null) {
            const half = Math.floor(n / 2);
            const off = ((i - sel + n + half) % n) - half; // circular row
            x = off * wSel * (small ? 0.95 : 1.2);
            turn = off ? 40 : 0;
            s = off ? zoom * 0.5 : zoom;
            seen = Math.abs(off) <= 2;
            state = off ? "back" : "front";
          } else if (hover !== null) {
            if (i === hover) {
              turn = 0;
              s = 1.1;
              state = "front";
            } else x += i < hover ? -7 : 7;
          }
          const active = i === sel;
          const colour = b.colours[picked[i]];
          const tinted = picked[i] > 0;
          const lighten = tinted && isLight(colour.hex);
          const tone =
            state === "front"
              ? "z-[2] after:opacity-0"
              : state === "back"
                ? "z-0 after:opacity-60"
                : "after:opacity-[.12]";
          /* the hanging cords only exist in the row, never on a zoomed blind */
          const cords =
            sel === null
              ? "before:absolute before:inset-x-[14%] before:-top-5 before:h-5 before:border-x-[1.5px] before:border-[#e4dccd] before:opacity-75 before:content-['']"
              : "";
          const src = `/showroom/blind-${b.kind}.webp`;
          return (
            <button
              key={b.kind}
              className={`absolute left-1/2 top-9 origin-[50%_0] border-0 bg-transparent p-0 will-change-transform transition-[transform,opacity,visibility] duration-1000 ease-[cubic-bezier(.22,1,.36,1)] after:pointer-events-none after:absolute after:inset-0 after:bg-[#120c08] after:transition-opacity after:duration-700 after:content-[''] cursor-pointer ${seen ? "visible opacity-100" : "invisible opacity-0"} ${cords} ${tone}`}
              aria-label={`${b.label} blinds, ${colour.name}`}
              aria-pressed={active}
              style={{
                width: wRest,
                height: hRest,
                transform: `translate3d(calc(-50% + ${x.toFixed(1)}px),0,0) scale(${s.toFixed(3)}) perspective(900px) rotateY(${turn}deg)`,
              }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => {
                setSel(i);
                setPage(Math.floor(i / per));
              }}
            >
              <span className="bs-win">
                <span className="absolute inset-0 isolate">
                  {missing[b.kind] ? (
                    <Blind kind={b.like} colour={colour} />
                  ) : (
                    <>
                      <img
                        className="pointer-events-none absolute inset-0 size-full object-cover"
                        style={lighten ? { filter: "grayscale(1) brightness(1.45)" } : undefined}
                        src={src}
                        alt=""
                        draggable={false}
                        onError={() => setMissing((m) => ({ ...m, [b.kind]: true }))}
                      />
                      {tinted && !lighten && (
                        <span
                          className="pointer-events-none absolute inset-0 opacity-80 mix-blend-multiply"
                          style={{ background: colour.hex }}
                        />
                      )}
                    </>
                  )}
                </span>
              </span>
            </button>
          );
        })}
        {sel === null &&
          !small &&
          P.map((b, i) =>
            Math.floor(i / per) !== curPage ? null : (
              <div
                key={b.kind}
                className={`absolute left-1/2 flex flex-col items-center gap-1 text-center text-[#f1e6d4] transition-opacity duration-500 ${hover === i ? "opacity-100" : "opacity-80"}`}
                style={{
                  top: 22 + hRest + 26,
                  width: gap,
                  transform: `translateX(calc(-50% + ${restX(i).toFixed(1)}px))`,
                }}
              >
                {ICONS[b.like]}
                <strong className="mt-2 text-[0.62rem] font-medium uppercase tracking-[0.14em] md:text-[0.75rem]">
                  {b.label}
                </strong>
                <span className="text-[0.6rem] opacity-65 md:text-xs">Blinds</span>
              </div>
            ),
          )}
        {[-1, 1].map((dir) => (
          <button
            key={dir}
            className={`${arrow} ${dir < 0 ? "left-[clamp(8px,11.5%,240px)] max-sm:left-[12%]" : "right-[clamp(8px,11.5%,240px)] max-sm:right-[12%]"}`}
            aria-label={dir < 0 ? "Previous blinds" : "Next blinds"}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => go(dir)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d={dir < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
            </svg>
          </button>
        ))}
      </div>

      {p && sel !== null && (
        <div className="wrap mt-4 flex flex-col items-center gap-4 text-center md:mt-8">
          <p className="opacity-90">
            <span className="font-display text-2xl">{p.name}</span>{" "}
            {p.colours[picked[sel]].name}, from {CUR}
            {p.base}
          </p>
          <div className="flex justify-center gap-3" role="group" aria-label="Colour">
            {p.colours.map((col, j) => (
              <button
                key={col.name}
                style={{ background: col.hex }}
                aria-label={col.name}
                title={col.name}
                aria-pressed={picked[sel] === j}
                className={`size-9 cursor-pointer rounded-full border border-white/35 p-0 transition duration-300 ${picked[sel] === j ? "scale-110 shadow-[0_0_0_2px_#3a2a1f,0_0_0_4px_#f6efe4]" : ""}`}
                onClick={() => setPicked(picked.map((v, k) => (k === sel ? j : v)))}
              />
            ))}
          </div>
          <AddToCart key={p.kind} slug={productFor(p.kind).slug} name={p.name} price={p.base} colour={p.colours[picked[sel]].name} className="w-full max-w-xs" />
        </div>
      )}
    </section>
  );
}
