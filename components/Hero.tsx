"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createFrameSequence } from "../lib/frameSequence";
import { scrollToY } from "../lib/scroll";

const wood =
  "linear-gradient(180deg,#f0dfc0 0%,#c9a97c 35%,#9a7a52 85%,#6f5435 100%)";

const collections = [
  {
    name: "Zebra",
    href: "/shop/zebra-blinds",
    img: "/images/c-zebra.webp",
  },
  {
    name: "Roller",
    href: "/shop/roller-blinds",
    img: "/images/c-roller.webp",
  },
  {
    name: "Wooden",
    href: "/shop/wooden-blinds",
    img: "/images/c-wooden.webp",
  },
];

// shutter-style card: dot -> thin line -> full rectangle
const DOT = "inset(50% 50% 50% 50% round 6px)";
const LINE = "inset(50% 0% 50% 0% round 6px)";
const FULL = "inset(0% 0% 0% 0% round 6px)";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const introPlayed = useRef(false);

  const preview = useRef<HTMLDivElement>(null);
  const previewTl = useRef<gsap.core.Timeline | null>(null);
  const activeIdx = useRef(-1);

  /* ---------- collection hover preview ---------- */
  useEffect(() => {
    const el = preview.current!;
    gsap.set(el, { clipPath: DOT });
    const tl = gsap
      .timeline({ paused: true })
      .fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0)
      .fromTo(
        el,
        { clipPath: DOT },
        { clipPath: LINE, duration: 0.38, ease: "power3.inOut" },
        0,
      )
      .fromTo(
        el,
        { clipPath: LINE },
        {
          clipPath: FULL,
          duration: 0.75,
          ease: "expo.out",
          immediateRender: false,
        },
        0.34,
      );
    previewTl.current = tl;
    return () => {
      tl.kill();
      previewTl.current = null;
      activeIdx.current = -1;
    };
  }, []);

  const showPreview = (i: number) => {
    const el = preview.current;
    const tl = previewTl.current;
    if (!el || !tl || activeIdx.current === i) return;
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    const wasOpen = activeIdx.current !== -1;
    activeIdx.current = i;

    el.querySelectorAll<HTMLElement>(".pv-item").forEach((item, k) => {
      if (k === i) {
        const zoom = item.querySelector(".pv-zoom");
        const cap = item.querySelector(".pv-cap");
        gsap.to(item, {
          autoAlpha: 1,
          duration: wasOpen ? 0.6 : 0.01,
          overwrite: true,
        });
        gsap.fromTo(
          zoom,
          { scale: 1.2 },
          { scale: 1, duration: 1.6, ease: "power3.out", overwrite: true },
        );
        gsap.fromTo(
          cap,
          { autoAlpha: 0, y: 14 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            delay: 0.25,
            ease: "power3.out",
            overwrite: true,
          },
        );
      } else {
        gsap.to(item, {
          autoAlpha: 0,
          duration: wasOpen ? 0.6 : 0.01,
          overwrite: true,
        });
      }
    });

    tl.timeScale(reducedMotion() ? 50 : 1).play();
  };

  const hidePreview = () => {
    const tl = previewTl.current;
    if (!tl || activeIdx.current === -1) return;
    activeIdx.current = -1;
    tl.timeScale(reducedMotion() ? 50 : 1.4).reverse();
  };

  const scrollToShades = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById("shades");
    if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY, 2);
  };

  /* ---------- intro + scroll reveal ---------- */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const mm = gsap.matchMedia(root);
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        wide: "(min-width: 768px)",
      },
      (ctx) => {
        const { motion, wide } = ctx.conditions!;
        const FRAMES = 240; // /public/hero-seq/{d,m}/0001..0240.webp
        const D = 3.7; // timeline length: the whole scroll maps onto this
        const seq = createFrameSequence(canvas.current!, {
          count: FRAMES,
          url: (i) =>
            `/hero-seq/${wide ? "d" : "m"}/${String(i + 1).padStart(4, "0")}.webp`,
          maxDpr: wide ? 1.5 : 2,
        });
        const playhead = { f: 0 };

        // Entrance: one ordered timeline, played once.
        let startIntro: (() => void) | undefined;
        if (motion && !introPlayed.current) {
          const loaded = document.documentElement.dataset.loaded === "1";
          const introTl = gsap
            .timeline({
              paused: !loaded, // waits for the loader's hand-off
              defaults: { ease: "power3.out" },
              onComplete: () => {
                introPlayed.current = true;
              },
            })
            .from(
              ".wall",
              { scale: 1.12, duration: 2.6, ease: "power2.out" },
              0,
            )
            .from(
              ".fx-frame",
              {
                autoAlpha: 0,
                duration: 1.6,
                ease: "power2.out",
              },
              0.1,
            )
            .from(
              ".fx-rim",
              { autoAlpha: 0, duration: 1.4, ease: "power2.out" },
              0.35,
            )
            .from(
              ".fx-floor",
              { autoAlpha: 0, y: 60, duration: 1.5, stagger: 0.15 },
              0.5,
            )
            .from(
              ".fx-tag",
              { autoAlpha: 0, y: 14, duration: 1, stagger: 0.1 },
              0.9,
            )
            .from(
              ".rise",
              {
                yPercent: 110,
                duration: 1.3,
                stagger: 0.14,
                ease: "power4.out",
              },
              1.0,
            )
            .from(".fx-sub", { autoAlpha: 0, y: 18, duration: 1 }, 1.5)
            .from(
              ".fx-item",
              { autoAlpha: 0, y: 20, duration: 0.9, stagger: 0.12 },
              1.7,
            )
            .from(
              ".fx-feat",
              { autoAlpha: 0, x: 28, duration: 0.9, stagger: 0.12 },
              1.8,
            )
            .from(".fx-scroll", { autoAlpha: 0, duration: 1 }, 2.4);
          if (!loaded) {
            startIntro = () => {
              if (document.documentElement.dataset.skipped === "1") {
                // skipped: show the finished hero and simply blur-fade it in
                introTl.progress(1);
                gsap.fromTo(
                  root.current,
                  { autoAlpha: 0, filter: "blur(16px)" },
                  {
                    autoAlpha: 1,
                    filter: "blur(0px)",
                    duration: 1.1,
                    ease: "power2.out",
                    clearProps: "filter,opacity,visibility",
                  },
                );
              } else introTl.play();
            };
            window.addEventListener("loader-done", startIntro, { once: true });
          }
        }
        // GSAP now owns the hidden state, so the CSS pre-hide can go
        root.current!.removeAttribute("data-intro");

        // Everything below is scrubbed by scroll: the arch opens, the copy
        // fades, the footage plays and the outro arrives, all on one pinned
        // timeline, so scrolling back plays it all in reverse.
        const tl = gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: () => `+=${Math.round(innerHeight * (wide ? 3.4 : 3))}`,
              pin: true,
              scrub: true, // Lenis already smooths the scroll
              anticipatePin: 1,
              invalidateOnRefresh: true,
              refreshPriority: 10,
              onLeave: () => hidePreview(),
              onLeaveBack: () => hidePreview(),
            },
          })
          .fromTo(
            ".frame",
            {
              clipPath: wide
                ? "inset(5% 23% 0% 23% round 27vw 27vw 0vw 0vw)"
                : "inset(9% 11% 52% 11% round 39vw 39vw 7vw 7vw)",
            },
            {
              clipPath: "inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)",
              ease: "power3.inOut",
              duration: 1.3,
            },
            0,
          )
          .to(".intro-copy", { autoAlpha: 0, duration: 0.5 }, 0)
          // the bottom/centre darkening is only for the intro headline: clear it so the footage is clean
          .to(
            ".intro-shade",
            { autoAlpha: 0, duration: 0.8, ease: "power2.out" },
            0,
          )
          .to(".silk", { yPercent: 40, duration: 1, ease: "power2.inOut" }, 0)
          .fromTo(
            ".room",
            { scale: 1.15 },
            { scale: 1, ease: "power2.out", duration: 1.6 },
            0,
          )
          .fromTo(
            ".louvre",
            { scaleY: 0.55 },
            {
              scaleY: 0.1,
              duration: 0.6,
              ease: "power2.inOut",
              stagger: { each: 0.03, from: "end" },
            },
            0.25,
          )
          .to(
            ".blind",
            { yPercent: -108, duration: 1.3, ease: "power2.inOut" },
            0.8,
          )
          .fromTo(
            ".outro",
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.5 },
            2.3,
          )
          .fromTo(
            ".say",
            { yPercent: 110 },
            { yPercent: 0, duration: 0.7, stagger: 0.15, ease: "power3.out" },
            2.4,
          )
          // the footage: frame 1 -> 240 across the whole scroll
          .to(
            playhead,
            {
              f: FRAMES - 1,
              ease: "none",
              duration: D,
              onUpdate: () => seq.setFrame(playhead.f),
            },
            0,
          );
        seq.setFrame(0);

        return () => {
          if (startIntro) window.removeEventListener("loader-done", startIntro);
          seq.destroy();
        };
      },
    );

    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      data-intro="pending"
      className="relative h-svh overflow-hidden bg-ivory"
    >
      <div
        className="wall absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url(/images/wall.webp), linear-gradient(100deg,#d9bf99,#e6cdaa 40%,#7d6647)",
        }}
      />
      <div className="frame fx-frame absolute inset-0 z-10 [will-change:clip-path] [clip-path:inset(9%_11%_52%_11%_round_39vw_39vw_7vw_7vw)] md:[clip-path:inset(5%_23%_0_23%_round_27vw_27vw_0_0)]">
        <div className="room absolute inset-0 [backface-visibility:hidden] [will-change:transform]">
          {/* scroll-scrubbed footage; the poster is frame 1 and shows until the canvas paints */}
          <canvas
            ref={canvas}
            aria-hidden
            className="absolute inset-0 h-full w-full bg-cover bg-center"
            style={{ backgroundImage: "url(/videos/hero-poster.webp)" }}
          />
        </div>

        {/* Desktop darkening, inside the clipped frame so it can't leak outside the arch */}
        <div
          aria-hidden
          className="intro-shade pointer-events-none absolute inset-0 max-md:hidden"
        >
          <div className="absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(transparent,#2a1f10cc_50%,#2a1f10)]" />
          <div className="absolute inset-x-[26%] bottom-[8%] top-[42%] bg-[radial-gradient(closest-side,#120c05d9,#120c0599_55%,transparent)]" />
        </div>

        <div className="outro invisible absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/10 via-35% to-transparent to-60%">
          <div className="wrap pb-8 text-ivory">
            <div className="relative flex flex-col gap-8 pb-10 md:flex-row md:items-end md:justify-between">
              <h2
                className="font-display leading-[.98]"
                style={{ fontSize: "clamp(2.8rem,min(6vw,11svh),6rem)" }}
              >
                {["Light is the finest", "thing in a room."].map((t) => (
                  <span key={t} className="block overflow-hidden pb-2">
                    <span className="say block">{t}</span>
                  </span>
                ))}
              </h2>
              <div className="max-w-xs md:pb-3">
                <p className="leading-relaxed text-ivory/80">
                  Blinds made to your window, so every hour of the day arrives
                  the way you want it.
                </p>
                <Link
                  href="/book-consultation"
                  className="group mt-5 inline-block"
                >
                  Book a consultation
                  <span className="mt-2 block h-px origin-left scale-x-50 bg-ivory transition-transform duration-500 group-hover:scale-x-100" />
                </Link>
              </div>

              {/* hover preview: sits over the paragraph, opens like a shutter */}
              <div
                ref={preview}
                aria-hidden
                className="pointer-events-none invisible absolute bottom-5 right-0 z-10 aspect-[4/3] w-[min(26rem,34vw)] overflow-hidden bg-[#2a1f10] max-md:hidden [clip-path:inset(50%_50%_50%_50%_round_6px)]"
              >
                {collections.map((c, i) => (
                  <div
                    key={c.name}
                    className="pv-item invisible absolute inset-0"
                  >
                    <img
                      src={c.img}
                      alt=""
                      className="pv-zoom absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <div className="pv-cap absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-ivory">
                      <div>
                        <p className="text-[0.62rem] tracking-[.3em] text-[#f1d3a5]">
                          COLLECTION 0{i + 1}
                        </p>
                        <p className="mt-1 font-display text-3xl leading-none">
                          {c.name} Blinds
                        </p>
                      </div>
                      <span className="grid size-9 place-items-center rounded-full border border-ivory/50">
                        <svg
                          viewBox="0 0 24 24"
                          className="size-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </span>
                    </div>
                  </div>
                ))}
                <div className="absolute inset-0 rounded-[6px] border border-[#ffe2b4]/30" />
              </div>
            </div>

            <nav
              aria-label="Collections"
              onMouseLeave={hidePreview}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node))
                  hidePreview();
              }}
              className="group/nav grid grid-cols-2 border-t border-ivory/25 md:grid-cols-4"
            >
              {collections.map((c, i) => (
                <Link
                  key={c.name}
                  href={c.href}
                  onMouseEnter={() => showPreview(i)}
                  onFocus={() => showPreview(i)}
                  className="group pt-5 font-display text-2xl text-ivory/70 transition-colors duration-300 group-hover/nav:text-ivory/35 hover:text-ivory!"
                >
                  {c.name}
                  <span className="mt-2 block h-px w-8 origin-left scale-x-0 bg-ivory transition-transform duration-500 group-hover:scale-x-100" />
                </Link>
              ))}
              <a
                href="#shades"
                onClick={scrollToShades}
                onMouseEnter={hidePreview}
                onFocus={hidePreview}
                className="group flex items-start gap-3 pt-5 font-display text-2xl text-[#f1bd78] transition-colors duration-300 group-hover/nav:text-[#f1bd78]/40 hover:text-[#f1bd78]! md:justify-end"
              >
                View all
                <span className="mt-1 grid size-7 place-items-center rounded-full border border-current transition-transform duration-300 group-hover:translate-x-1">
                  <svg
                    viewBox="0 0 24 24"
                    className="size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>
            </nav>
          </div>
        </div>
        <div className="blind hidden pointer-events-none absolute inset-0">
          <div className="flex h-full flex-col">
            {Array.from({ length: 18 }, (_, i) => (
              <div
                key={i}
                className="louvre flex-1"
                style={{
                  background: wood,
                  transform: "scaleY(.55)",
                  boxShadow: "0 6px 10px #0005",
                }}
              />
            ))}
          </div>
          {["35%", "65%"].map((x) => (
            <div
              key={x}
              className="absolute inset-y-0 w-px bg-ivory opacity-70"
              style={{ left: x }}
            />
          ))}
          <div
            className="absolute inset-x-0 bottom-0 h-4"
            style={{ background: wood, boxShadow: "0 10px 18px #0008" }}
          />
        </div>
      </div>

      <div className="intro-copy pointer-events-none absolute inset-0 z-20 text-[#fbe9cd]">
        {/* glowing arch rim */}
        <div className="fx-rim absolute bottom-[52%] left-[11%] right-[11%] top-[9%] rounded-b-[7vw] rounded-t-[39vw] border-[5px] border-[#ffe2b4] shadow-[0_0_28px_#ffd59a99,inset_0_0_50px_#0008] md:bottom-0 md:left-[23%] md:right-[23%] md:top-[5%] md:rounded-b-none md:rounded-t-[27vw] md:border-[7px] md:border-b-0" />

        {/* mobile only: darkened floor below the arch */}
        <div className="absolute inset-x-0 bottom-0 h-[50%] bg-[linear-gradient(transparent,#5c432b_35%,#6e5236)] md:hidden" />

        {/* wavy floor along the bottom edge */}
        <img
          src="/images/hero-wave.webp"
          alt=""
          aria-hidden
          draggable={false}
          className="silk fx-floor absolute inset-x-0 bottom-0 h-[8%] w-full select-none md:h-auto"
        />
        <div
          className="silk fx-floor absolute bottom-0 left-0 h-1/2 w-1/5 bg-contain bg-left-bottom bg-no-repeat blur-[2px]"
          style={{ backgroundImage: "url(/images/plant.webp)" }}
        />

        <p className="fx-tag absolute left-[9%] top-[42%] hidden text-sm leading-6 tracking-[.12em] text-char lg:block">
          PREMIUM
          <br />
          WINDOW SOLUTIONS
        </p>

        <ul className="absolute right-[6%] top-[31%] hidden w-48 divide-y divide-[#f1d3a5]/40 text-sm lg:block">
          {[
            ["Elegant Designs", "icon-blinds"],
            ["Custom Fit", "icon-layers"],
            ["Lasting Quality", "icon-shield"],
          ].map(([t, icon]) => (
            <li key={t} className="fx-feat flex items-center gap-4 py-3.5">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-[#ffe2b4]/60 bg-gradient-to-br from-white/15 to-black/10 shadow-lg backdrop-blur-md">
                <img
                  src={`/images/${icon}.webp`}
                  alt=""
                  className="size-10 object-contain"
                />
              </span>
              {t}
            </li>
          ))}
        </ul>

        <div className="absolute inset-x-0 top-[51%] px-6 text-center [text-shadow:0_2px_14px_#0008] md:bottom-[13%] md:top-auto md:[text-shadow:0_3px_18px_#000c]">
          <p className="fx-tag mb-3 text-[0.62rem] tracking-[.3em] text-[#f1d3a5] lg:hidden">
            PREMIUM WINDOW SOLUTIONS
          </p>
          <h1 className="font-display text-[length:clamp(2.3rem,min(10vw,5.9svh),3.6rem)] leading-[1.05] md:text-[length:clamp(3.2rem,min(6vw,11.5svh),7.5rem)]">
            <span className="block overflow-hidden">
              <span className="rise block">Windows, dressed in a</span>
            </span>
            <span className="block overflow-hidden pb-3">
              <em className="rise block text-[1.1em] text-[#f1bd78]">
                different light.
              </em>
            </span>
          </h1>
          <p className="fx-sub mx-auto mt-3 max-w-[18.5rem] text-[0.82rem] leading-[1.55] text-[#fbe9cd]/90 md:mt-2 md:max-w-lg md:text-base md:leading-normal">
            Tailored blinds and shades that bring comfort, privacy, and timeless
            style to your spaces.
          </p>

          <div className="pointer-events-auto mt-4 flex flex-col items-center justify-center gap-3 md:mt-6 md:flex-row md:gap-7">
            {/* Primary */}
            <div className="fx-item flex w-full justify-center md:w-auto">
              <Link
                href="/shop"
                className="group relative inline-flex w-full max-w-[15rem] items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-b from-[#f8e3bb] to-[#d8a55b] py-2 pl-6 pr-2 text-[0.85rem] font-medium tracking-wide text-[#2a1f10] shadow-[0_8px_24px_-8px_#e8b46a99,inset_0_1px_0_#fffa] ring-1 ring-[#fff3d6]/70 transition duration-300 [text-shadow:none] hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_#f1bd78cc,inset_0_1px_0_#fffa] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe2b4] active:translate-y-0 md:w-auto md:max-w-none md:text-[0.9rem]"
              >
                <span
                  aria-hidden
                  className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/50 blur-md transition-transform duration-700 ease-out group-hover:translate-x-[520%]"
                />
                <span className="relative">Explore collections</span>
                <span className="relative grid size-7 place-items-center rounded-full bg-[#2a1f10] text-[#f8e3bb] transition-transform duration-300 group-hover:translate-x-0.5 md:size-8">
                  <svg
                    viewBox="0 0 24 24"
                    className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </div>

            {/* Secondary */}
            <div className="fx-item flex w-full justify-center md:w-auto">
              <button
                onClick={() => {
                  // glide to the end of the pinned section so the footage plays through
                  const wide = window.matchMedia("(min-width: 768px)").matches;
                  scrollToY(Math.round(innerHeight * (wide ? 3.4 : 3)) + 2, 5);
                }}
                className="group flex items-center gap-3 text-[0.82rem] tracking-wide focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe2b4] md:text-[0.9rem]"
              >
                <span className="relative grid size-9 place-items-center md:size-11">
                  <span
                    aria-hidden
                    className="absolute inset-0 animate-ping rounded-full border border-[#ffe2b4]/40 [animation-duration:2.6s]"
                  />
                  <span className="absolute inset-0 rounded-full border border-[#ffe2b4]/60 bg-white/10 shadow-[inset_0_1px_0_#fff3,0_6px_20px_-6px_#000a] backdrop-blur-md transition duration-300 group-hover:scale-105 group-hover:border-[#ffe2b4] group-hover:bg-[#f8e3bb]" />
                  <svg
                    viewBox="0 0 24 24"
                    className="relative size-3.5 translate-x-px fill-current text-[#fbe9cd] transition-colors duration-300 group-hover:text-[#2a1f10] md:size-4"
                    aria-hidden
                  >
                    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" />
                  </svg>
                </span>
                <span className="relative">
                  See in action
                  <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-[#ffe2b4] transition-transform duration-500 group-hover:scale-x-100" />
                </span>
              </button>
            </div>
          </div>

          <ul className="mx-auto mt-5 grid max-w-xs grid-cols-3 divide-x divide-[#f1d3a5]/25 text-[0.68rem] leading-tight md:hidden [@media(max-height:749px)]:hidden">
            {[
              ["Elegant Designs", "icon-blinds"],
              ["Custom Fit", "icon-layers"],
              ["Lasting Quality", "icon-shield"],
            ].map(([t, icon]) => (
              <li
                key={t}
                className="fx-feat flex flex-col items-center gap-1.5 px-2"
              >
                <span className="grid size-10 place-items-center rounded-xl border border-[#ffe2b4]/50 bg-white/10">
                  <img
                    src={`/images/${icon}.webp`}
                    alt=""
                    className="size-8 object-contain"
                  />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div
          aria-hidden
          className="fx-scroll absolute bottom-3 left-1/2 hidden -translate-x-1/2 justify-center [@media(max-width:767px)_and_(min-height:760px)]:flex"
        >
          <span className="flex h-8 w-5 justify-center rounded-full border border-white/70 pt-1.5">
            <span className="size-1 animate-bounce rounded-full bg-white" />
          </span>
        </div>
      </div>
    </section>
  );
}
