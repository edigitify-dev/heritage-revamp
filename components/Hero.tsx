"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Instrument_Serif } from "next/font/google";
import { ArrowRight, Play, Plus } from "lucide-react";
import gsap from "gsap";
import { drawScene, drawPhone, TEXTURES, W, H, PW, PH } from "./heroScene";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

const STYLES = [
  { name: "Roller Blinds", slug: "roller-blinds", text: "Soft daylight with a clean finish.", swatch: "url(/images/tex-ivory.webp) center/220%" },
  { name: "Zebra Blinds", slug: "zebra-blinds", text: "Light control with modern elegance.", swatch: "repeating-linear-gradient(170deg,transparent 0 8px,rgba(236,205,165,.55) 8px 16px), url(/images/tex-linen.webp) center/220%" },
  { name: "Wooden Blinds", slug: "wooden-blinds", text: "Warm timber, tilted to your mood.", swatch: "repeating-linear-gradient(180deg,transparent 0 7px,rgba(0,0,0,.55) 7px 9px), url(/images/tex-walnut.webp) center/220%" },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [style, setStyle] = useState(1);
  const [card, setCard] = useState(true);
  const styleRef = useRef(1);
  styleRef.current = style;
  // drop: how far each blind is lowered. tune: zebra overlap / slat tilt
  const s = useRef({ drop: [0.12, 0.12], tune: 0.7 });
  const demo = useRef<gsap.core.Timeline | null>(null);

  const timer = useRef<gsap.core.Tween | null>(null);
  const HOLD = 4.5; // seconds each blind stays before the next one
  const TUNE = [0.6, 0.7, 0.45]; // how open each style hangs

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const schedule = () => {
    timer.current?.kill();
    if (!calm()) timer.current = gsap.delayedCall(HOLD, () => change((styleRef.current + 1) % STYLES.length));
  };

  // roll the current blind up, swap the material, roll the new one down
  const change = (next: number) => {
    timer.current?.kill();
    demo.current?.kill();
    const swap = () => {
      styleRef.current = next;
      s.current.tune = TUNE[next];
      setStyle(next);
    };
    if (calm()) return swap();
    const words = root.current!.querySelectorAll("[data-swap]");
    demo.current = gsap
      .timeline({ onComplete: schedule })
      .to(s.current.drop, { 0: 0.03, 1: 0.03, duration: 1.1, stagger: 0.12, ease: "power2.in" })
      .to(words, { opacity: 0, y: -8, duration: 0.3 }, "-=0.35")
      .call(swap)
      .to(words, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, "+=0.1")
      .to(s.current.drop, { 0: 0.86, 1: 0.86, duration: 1.7, stagger: 0.15, ease: "power3.out" }, "<");
  };

  useEffect(() => {
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    const load = (src: string) => Object.assign(new Image(), { src });
    const room = load("/images/hero-scene.webp");
    const tex = TEXTURES.map(load);
    const mobile = ["hero-mobile", "cut-sofa", "cut-table"];
    const phone = matchMedia("(max-width: 767px)");
    let parts: HTMLImageElement[] = [];
    const full = Object.assign(document.createElement("canvas"), { width: W, height: H }).getContext("2d")!;
    const size = () => {
      cv.width = phone.matches ? PW : W;
      cv.height = phone.matches ? PH : H;
      if (phone.matches && !parts.length) parts = mobile.map((n) => load(`/images/${n}.webp`));
    };
    size();
    phone.addEventListener("change", size);
    const sun = Object.assign(document.createElement("canvas"), { width: 440, height: 248 });
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root.current!);

    const ready = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
    const draw = () => {
      const small = phone.matches;
      if (!visible || !tex.every(ready) || !(small ? parts.every(ready) : ready(room))) return;
      const v = s.current, kind = styleRef.current;
      if (small) drawPhone(g, full, sun, parts, v.drop, v.tune, kind, tex);
      else drawScene(g, sun, room, v.drop, v.tune, kind, tex);
    };
    gsap.ticker.add(draw);

    // one entrance, played once, when the loader hands over. Everything starts hidden
    // (opacity-0 in the markup), so nothing shows early and then animates again
    let intro: gsap.core.Timeline | undefined;
    const go = () => {
      const q = gsap.utils.selector(root);
      intro = gsap
        .timeline({ defaults: { ease: "expo.out", duration: 1.5 } })
        .fromTo(q("[data-eyebrow]"), { opacity: 0, letterSpacing: "0.6em" }, { opacity: 0.6, letterSpacing: "0.35em" }, 0.1)
        .set(q("[data-title]"), { opacity: 1 }, 0.2)
        .fromTo(q("[data-line]"), { yPercent: 115 }, { yPercent: 0, stagger: 0.14 }, 0.2)
        .fromTo(q("[data-rise]"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.12, duration: 1.2 }, 0.65)
        .fromTo(q("[data-late]"), { opacity: 0 }, { opacity: 1, duration: 1, ease: "power2.out" }, 1.6);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        intro.progress(1);
        gsap.set(s.current.drop, { 0: 0.86, 1: 0.86 });
        return;
      }
      demo.current = gsap.timeline({ delay: 0.5, onComplete: schedule }).to(s.current.drop, { 0: 0.86, 1: 0.86, duration: 2.6, stagger: 0.18, ease: "power2.inOut" });
    };
    if (document.documentElement.dataset.loaded === "1") go();
    else addEventListener("loader-done", go, { once: true });
    return () => {
      removeEventListener("loader-done", go);
      gsap.ticker.remove(draw);
      demo.current?.kill();
      intro?.kill();
      timer.current?.kill();
      io.disconnect();
      phone.removeEventListener("change", size);
    };
  }, []);

  const play = () => {
    timer.current?.kill();
    demo.current?.kill();
    demo.current = gsap
      .timeline({ defaults: { duration: 1.6, ease: "power2.inOut" }, onComplete: schedule })
      .to(s.current.drop, { 0: 0.12, 1: 0.12, stagger: 0.15 })
      .to(s.current.drop, { 0: 1, 1: 1, stagger: 0.15 })
      .to(s.current, { tune: 0 })
      .to(s.current, { tune: 1 })
      .to(s.current, { tune: 0.7 })
      .to(s.current.drop, { 0: 0.86, 1: 0.86 });
  };

  return (
    <section ref={root} id="hero" className="relative h-svh min-h-[560px] overflow-hidden bg-cocoa-deep text-[#f6ecdf]">
      {/* the stage covers the screen like a background image; on narrow screens it centres on the window */}
      <div
        className="absolute inset-0 [--w:max(100vw,177.7svh)] md:inset-auto md:left-[calc((100vw_-_var(--w))/2)] md:top-1/2 md:aspect-[1672/941] md:w-[var(--w)] md:-translate-y-1/2"
      >
        <canvas
          ref={canvas}
          role="img"
          aria-label="Living room with adjustable blinds"
          className="h-full w-full object-cover"
        />
        <div data-late className="opacity-0">
        <button type="button" aria-label="Show blind details" aria-expanded={card} onClick={() => setCard(!card)} className="absolute left-[69.8%] top-[46%] hidden size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-black/20 backdrop-blur md:grid">
          <span className="absolute inset-0 animate-ping rounded-full border border-white/40 motion-reduce:hidden" />
          <Plus className={`size-5 transition-transform ${card ? "rotate-45" : ""}`} />
        </button>
        {card && (
          <Link href={`/shop/${STYLES[style].slug}`} className="absolute left-[72.7%] top-[48%] hidden w-[17.3%] items-center gap-3 rounded-xl border border-white/20 bg-[#4a3524]/70 p-3 backdrop-blur-md md:flex">
            <span data-swap className="aspect-square w-1/4 shrink-0 rounded-lg" style={{ background: STYLES[style].swatch }} />
            <span data-swap className="min-w-0 flex-1">
              <b className="block text-sm font-medium">{STYLES[style].name}</b>
              <span className="block text-xs opacity-60">{STYLES[style].text}</span>
            </span>
            <ArrowRight className="size-4 shrink-0" />
          </Link>
        )}
        </div>
      </div>

      <div className="pointer-events-none absolute left-[10vw] right-[10vw] top-[max(6rem,19svh)] md:left-[22vw] md:right-auto md:top-[24svh]">
        <p data-eyebrow className="text-[0.7rem] uppercase tracking-[0.35em] opacity-0">Premium window blinds</p>
        <h1 data-title className={`${serif.className} mt-4 text-[min(21vw,10.5svh)] leading-[0.95] opacity-0 md:text-[min(6.6vw,11.7svh)]`}>
          <span className="block overflow-hidden pb-[0.12em]">
            <span data-line className="block">
              Light, <span aria-hidden className="inline-block h-px w-[0.6em] bg-current align-middle opacity-40" />
            </span>
          </span>
          <span className="-mt-[0.12em] block overflow-hidden pb-[0.18em]">
            <span data-line className="block">
              Your <em>Way</em>
            </span>
          </span>
        </h1>
        <div data-rise className="opacity-0">
          <p className="mt-3 max-w-[18rem] opacity-70">Elegant, functional, and made for modern spaces.</p>
        </div>
        <div data-rise className="opacity-0">
        <button type="button" onClick={play} className="group pointer-events-auto mt-6 flex items-center gap-5 text-sm">
          <span className="grid size-16 place-items-center rounded-full border border-white/40 transition group-hover:scale-110 group-hover:bg-white/10">
            <Play className="size-5" />
          </span>
          See It in Motion
        </button>
        </div>
        <div data-rise className="opacity-0">
        <Link href={`/shop/${STYLES[style].slug}`} className="pointer-events-auto mt-6 flex items-center gap-4 rounded-2xl border border-[#e8c9a0]/40 bg-[#3a2517]/60 p-4 backdrop-blur-md md:hidden">
          <span data-swap className="size-16 shrink-0 rounded-lg" style={{ background: STYLES[style].swatch }} />
          <span data-swap className="min-w-0 flex-1">
            <b className="block text-base font-medium">{STYLES[style].name}</b>
            <span className="block text-sm opacity-60">{STYLES[style].text}</span>
          </span>
          <ArrowRight className="size-5 shrink-0" />
        </Link>
        </div>
      </div>

      <div data-late className="opacity-0">
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 border-white/20 md:bottom-auto md:translate-x-0 md:left-[5vw] md:top-[40svh] md:flex-col md:border-l">
        {STYLES.map((x, i) => (
          <button key={x.slug} type="button" aria-label={x.name} aria-pressed={style === i} onClick={() => i !== style && change(i)} className={`border-b-2 px-7 py-3 text-sm md:-ml-px md:border-b-0 md:border-l-2 md:py-4 md:pl-5 md:pr-0 ${style === i ? "border-white" : "border-white/20 opacity-60 md:border-transparent"}`}>
            0{i + 1}
          </button>
        ))}
      </div>
      </div>

    </section>
  );
}
