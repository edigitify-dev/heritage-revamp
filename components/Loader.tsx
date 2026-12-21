"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import type { Progress } from "./LoaderScene";
const LoaderScene = dynamic(() => import("./LoaderScene"), { ssr: false });

/**
 * Sequence: blinds blur-fade in (only once the 3D scene has really rendered)
 * -> rope pulls itself -> slats tilt open -> blind lifts off the top -> hero starts.
 */
export default function Loader() {
  const pathname = usePathname();
  const [done, setDone] = useState(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const skipRef = useRef<() => void>(() => {});
  const prog = useRef<Progress>({ open: 0, lift: 0, pull: 0 });
  const cover = useRef<HTMLDivElement>(null),
    wrap = useRef<HTMLDivElement>(null);
  const sceneReady = useRef<() => void>(() => {});

  useEffect(() => {
    const html = document.documentElement;
    const finish = () => {
      html.dataset.loaded = "1";
      window.dispatchEvent(new Event("loader-done"));
    };
    // the long intro only plays on the home page, once per visit (add ?intro to the URL to replay it)
    let seen = false;
    try {
      seen =
        sessionStorage.getItem("hws-intro") === "1" &&
        !new URLSearchParams(location.search).has("intro");
    } catch {}
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      pathname !== "/" ||
      seen
    ) {
      finish();
      setDone(true);
      return;
    }
    try {
      sessionStorage.setItem("hws-intro", "1");
    } catch {}
    html.style.overflow = "hidden";
    window.scrollTo(0, 0);
    let tl: gsap.core.Timeline | undefined,
      dead = false;

    // "Skip intro": no speed-up. The loader blur-fades away and the hero blur-fades in.
    skipRef.current = () => {
      if (dead) return;
      dead = true;
      tl?.kill();
      html.dataset.skipped = "1";
      finish(); // lets the hero (and smooth scroll) start straight away
      gsap.to(box.current, {
        opacity: 0,
        filter: "blur(18px)",
        duration: 0.9,
        ease: "power2.out",
        onComplete: () => {
          html.style.overflow = "";
          setDone(true);
        },
      });
    };

    const ready = new Promise<void>((r) => {
      sceneReady.current = r;
    });
    const timeout = new Promise<void>((r) => setTimeout(r, 7000)); // never hang the page
    Promise.all([document.fonts.ready, Promise.race([ready, timeout])]).then(
      () => {
        if (dead) return;
        tl = gsap.timeline({
          delay: 0.25,
          onComplete: () => {
            html.style.overflow = "";
            setDone(true);
          },
        });
        tl.to(
          wrap.current,
          {
            opacity: 1,
            filter: "blur(0px)",
            scale: 1,
            duration: 2,
            ease: "power2.out",
          },
          0,
        )
          .set(cover.current, { opacity: 0 }, 2)
          .set(wrap.current, { clearProps: "filter" }, 2.05)
          // automatic rope pull; slats start opening as the knob reaches its lowest point
          .to(
            prog.current,
            { pull: 1, duration: 0.9, ease: "power2.inOut" },
            1.9,
          )
          .to(
            prog.current,
            { open: 1, duration: 1.9, ease: "power2.inOut" },
            2.65,
          )
          .to(
            prog.current,
            { pull: 0, duration: 1, ease: "elastic.out(1, 0.45)" },
            2.85,
          )
          .to(
            prog.current,
            { lift: 1, duration: 1.8, ease: "power3.inOut" },
            3.9,
          )
          .call(finish, [], 5.1);
        tlRef.current = tl;
      },
    );
    return () => {
      dead = true;
      tl?.kill();
      html.style.overflow = "";
    };
  }, []);

  if (done) return null;
  return (
    <div ref={box} className="fixed inset-0 z-[100]">
      <div aria-hidden="true" className="absolute inset-0">
        <div ref={cover} className="absolute inset-0 bg-beige" />
        <div
          ref={wrap}
          className="absolute inset-0 will-change-[filter,opacity]"
          style={{ opacity: 0, filter: "blur(16px)", transform: "scale(1.03)" }}
        >
          <LoaderScene prog={prog} onReady={() => sceneReady.current()} />
        </div>
      </div>
      <button
        type="button"
        onClick={() => skipRef.current()}
        className="animate-fade-late absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full bg-ivory/70 px-5 py-2 text-[11px] uppercase tracking-[0.22em] text-charcoal/80 backdrop-blur transition-colors hover:bg-ivory"
      >
        Skip intro
      </button>
    </div>
  );
}
