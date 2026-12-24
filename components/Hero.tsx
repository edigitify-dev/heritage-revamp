"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Layers, ShieldCheck, Sun } from "lucide-react";
import gsap from "gsap";
import { createFrameSequence } from "../lib/frameSequence";
import { scrollToY } from "../lib/scroll";
import { products } from "../lib/products";

const FRAMES = 240; // /public/hero-room/{d,m}/0001..0240.webp
const SECONDS = 15; // length of the film
const HOLD = 0.93; // the last frame holds for the final 7% of the scroll

// from: second at which the text appears, show: second to jump to from the rail
const chapters = [
  {
    name: "Light,",
    line: "Your Way.",
    text: `A curated range of ${products.length} blind styles that balance privacy, comfort and timeless design.`,
    from: 0,
    show: 0,
  },
  {
    name: "Zebra",
    line: "Stripes you can tune.",
    text: "Sheer and solid bands slide past each other, from a soft glow to privacy.",
    slug: "zebra-blinds",
    from: 3.2,
    show: 5,
  },
  {
    name: "Roller",
    line: "Clean, then gone.",
    text: "One smooth panel that filters the day and disappears when raised.",
    slug: "roller-blinds",
    from: 6.3,
    show: 7.5,
  },
  {
    name: "Wooden",
    line: "The warmth of timber.",
    text: "Tilt the slats to let in exactly as much of the day as you want.",
    slug: "wooden-blinds",
    from: 8.6,
    show: 10.2,
  },
  {
    name: "Honeycomb",
    line: "Sunlight turned amber.",
    text: "Soft cellular pleats that make a bright window gentle.",
    slug: "honeycomb-blinds",
    from: 11.2,
    show: 12.5,
  },
  {
    name: "Blackout",
    line: "Night, whenever you like.",
    text: "A dense fabric for bedrooms and screen rooms.",
    slug: "blackout-blinds",
    from: 14,
    show: 15,
  },
];

const features = [
  [Sun, "Light Control"],
  [Layers, "Modern Design"],
  [ShieldCheck, "Long Lasting"],
] as const;

// small fabric samples for the picker, drawn in CSS
const swatches = [
  "repeating-linear-gradient(#e8dccb 0 7px, #7a604a 7px 13px)",
  "repeating-linear-gradient(90deg, #ffffff14 0 1px, transparent 1px 3px), linear-gradient(135deg, #cbb8a0, #a9957c)",
  "repeating-linear-gradient(#9a5f34 0 7px, #4a2a16 7px 9px)",
  "repeating-linear-gradient(170deg, #f1e8d8 0 6px, #cdbfa6 6px 11px)",
  "repeating-linear-gradient(45deg, #ffffff0d 0 1px, transparent 1px 4px), linear-gradient(135deg, #3a3a3c, #1d1d20)",
];

// letters turn into place one by one, like slats catching the sun
function Letters({ text }: { text: string }) {
  let n = 0;
  return text.split(" ").map((word, w) => (
    <span key={w} aria-hidden>
      {w > 0 && " "}
      <span className="inline-block whitespace-nowrap">
        {[...word].map((letter, i) => (
          <span
            key={i}
            className="hero-ch"
            style={{ "--d": `${n++ * 45}ms` } as CSSProperties}
          >
            {letter}
          </span>
        ))}
      </span>
    </span>
  ));
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);

  // hold the first headline until the loader hands over
  useEffect(() => {
    const go = () => setReady(true);
    if (document.documentElement.dataset.loaded === "1") go();
    else window.addEventListener("loader-done", go, { once: true });
    return () => window.removeEventListener("loader-done", go);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    let seq: ReturnType<typeof createFrameSequence>;
    let last = -1;

    const update = () => {
      const r = root.current!.getBoundingClientRect();
      const p = Math.min(Math.max(-r.top / (r.height - innerHeight), 0), 1);
      if (p === last) return;
      last = p;
      const t = Math.min(p / HOLD, 1) * SECONDS;
      seq.setFrame((t / SECONDS) * (FRAMES - 1));
      setActive(chapters.reduce((a, c, i) => (t >= c.from ? i : a), 0));
      bars.current.forEach((bar, i) => {
        if (!bar) return;
        const from = chapters[i + 1].from;
        const to = chapters[i + 2]?.from ?? SECONDS;
        bar.style.transform = `scaleX(${Math.min(Math.max((t - from) / (to - from), 0), 1)})`;
      });
    };
    const load = () => {
      seq?.destroy();
      const dir = mq.matches ? "d" : "m";
      seq = createFrameSequence(canvas.current!, {
        count: FRAMES,
        url: (i) => `/hero-room/${dir}/${String(i + 1).padStart(4, "0")}.webp`,
        maxDpr: mq.matches ? 1.5 : 2,
      });
      last = -1;
      update();
    };
    const resize = () => {
      seq.resize();
      last = -1;
    };

    load();
    gsap.ticker.add(update);
    mq.addEventListener("change", load);
    addEventListener("resize", resize);
    return () => {
      gsap.ticker.remove(update);
      mq.removeEventListener("change", load);
      removeEventListener("resize", resize);
      seq.destroy();
    };
  }, []);

  const jump = (second: number) => {
    const el = root.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(
      top + (second / SECONDS) * HOLD * (el.offsetHeight - innerHeight),
      2,
    );
  };

  return (
    <section
      ref={root}
      id="hero"
      className="relative h-[550svh] bg-cocoa-deep md:h-[650svh]"
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden text-beige">
        <div className="relative h-[46svh] shrink-0 md:absolute md:inset-0 md:h-auto">
          <div className="absolute inset-0">
            <picture>
              <source
                media="(min-width: 768px)"
                srcSet="/hero-room/d/0001.webp"
              />
              <img
                src="/hero-room/m/0001.webp"
                alt="A living room window fitted with a series of different blinds"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </picture>
            <canvas
              ref={canvas}
              aria-hidden
              className="absolute inset-0 h-full w-full"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa-deep via-transparent to-transparent md:bg-[linear-gradient(90deg,#1f140cf5_0%,#1f140cd9_24%,#1f140c66_40%,transparent_55%)]" />
        </div>

        <div className="wrap relative grid flex-1 content-center md:h-full md:w-[46vw] md:pb-24 md:pt-24">
          {chapters.map((c, i) => {
            const on = ready && i === active;
            const Title = i === 0 ? "h1" : "h2";
            return (
              <div
                key={c.name}
                inert={!on}
                className={`self-center [grid-area:1/1] ${on ? "hero-on" : ""}`}
              >
                <p className="hero-rise mb-3 flex items-center gap-4 text-[0.65rem] uppercase tracking-[0.35em] md:mb-6 md:text-xs">
                  Premium window blinds
                  <span className="h-px w-16 bg-gold" />
                </p>
                <Title
                  aria-label={i === 0 ? `${c.name} ${c.line}` : c.name}
                  className="hero-title leading-[0.95] [perspective:800px]"
                >
                  <span className="block text-5xl md:text-[min(6.8vw,13svh)]">
                    <Letters text={c.name} />
                  </span>
                  {i === 0 && (
                    <span
                      aria-hidden
                      className="hero-script text-6xl md:text-[min(7.2vw,13.5svh)]"
                    >
                      {c.line}
                    </span>
                  )}
                </Title>
                {i > 0 && (
                  <p
                    className="hero-rise mt-2 font-display text-2xl italic text-gold md:text-[min(2.8vw,5.5svh)]"
                    style={{ "--d": "300ms" } as CSSProperties}
                  >
                    {c.line}
                  </p>
                )}
                <p
                  className="hero-rise mt-3 max-w-sm text-sm opacity-90 md:mt-5 md:text-lg"
                  style={{ "--d": "450ms" } as CSSProperties}
                >
                  {c.text}
                </p>
                <div
                  className="hero-rise mt-4 flex flex-wrap items-center gap-3 md:mt-7 md:gap-5"
                  style={{ "--d": "600ms" } as CSSProperties}
                >
                  <Link
                    href={c.slug ? `/shop/${c.slug}` : "/shop"}
                    className="group inline-flex items-center gap-2 rounded-md bg-[#efd7b0] px-5 py-3 text-sm font-semibold text-cocoa-deep transition-colors hover:bg-beige md:px-6"
                  >
                    {c.slug ? `Shop ${c.name} Blinds` : "Explore Collections"}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/book-consultation"
                    className="rounded-md border border-beige/40 px-5 py-3 text-sm transition-colors hover:bg-beige/10 md:px-6"
                  >
                    Book a Consultation
                  </Link>
                </div>
              </div>
            );
          })}
          <ul className="mt-8 hidden divide-x divide-beige/20 [@media(min-width:768px)_and_(min-height:700px)]:flex">
            {features.map(([Icon, label]) => (
              <li
                key={label}
                className="grid justify-items-center gap-2 px-6 text-sm first:pl-0"
              >
                <Icon className="size-6 text-gold" strokeWidth={1.3} />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <nav
          aria-label="Jump to a blind"
          className="relative mx-3 mb-3 grid grid-cols-5 gap-1 rounded-2xl border border-gold/35 bg-cocoa-deep/55 p-2 backdrop-blur-md md:absolute md:inset-x-0 md:bottom-5 md:mx-auto md:mb-0 md:w-[min(92vw,58rem)] md:p-4"
        >
          {chapters.slice(1).map((c, i) => {
            const on = active === i + 1;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => jump(c.show)}
                aria-current={on ? "step" : undefined}
                className="group flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-xl p-1 md:flex-row md:gap-3"
              >
                <span
                  className={`size-9 shrink-0 rounded-lg border-2 transition duration-300 group-hover:-translate-y-0.5 md:h-11 md:w-14 ${on ? "border-[#ffe2b4] shadow-[0_0_16px_#f1bd7899]" : "border-transparent"}`}
                  style={{ backgroundImage: swatches[i] }}
                />
                <span className="w-full min-w-0 text-center md:text-left">
                  <span className="block truncate text-[0.6rem] md:text-sm">
                    {c.name}
                  </span>
                  <span className="mt-1 hidden h-px bg-beige/20 md:block">
                    <span
                      ref={(el) => {
                        bars.current[i] = el;
                      }}
                      className="block h-full origin-left scale-x-0 bg-gold"
                    />
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
