"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import type { Progress } from "./LoaderScene";
const LoaderScene = dynamic(() => import("./LoaderScene"), { ssr: false });

/**
 * Sequence: closed blinds blur-fade in and WAIT. The visitor clicks / taps, or pulls
 * the cord down -> slats tilt open -> blind lifts off the top -> hero starts.
 */
export default function Loader() {
  const pathname = usePathname();
  const [done, setDone] = useState(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const prog = useRef<Progress>({ open: 0, lift: 0, pull: 0 });
  const cover = useRef<HTMLDivElement>(null),
    wrap = useRef<HTMLDivElement>(null);
  const openRef = useRef<() => void>(() => {});
  const drag = useRef<{ y: number; moved: number } | null>(null);
  const [opening, setOpening] = useState(false);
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
    const remember = () => {
      try {
        sessionStorage.setItem("hws-intro", "1");
      } catch {}
    };
    html.style.overflow = "hidden";
    window.scrollTo(0, 0);
    let tl: gsap.core.Timeline | undefined,
      dead = false;

    const ready = new Promise<void>((r) => {
      sceneReady.current = r;
    });
    const timeout = new Promise<void>((r) => setTimeout(r, 7000)); // never hang the page
    // fade the closed blinds in, then wait for the visitor
    let opened = false;
    Promise.all([document.fonts.ready, Promise.race([ready, timeout])]).then(
      () => {
        if (dead || opened) return;
        tl = gsap
          .timeline()
          .to(wrap.current, {
            opacity: 1,
            filter: "blur(0px)",
            scale: 1,
            duration: 1.4,
            ease: "power2.out",
          })
          .set(cover.current, { opacity: 0 })
          .set(wrap.current, { clearProps: "filter" });
      },
    );

    openRef.current = () => {
      if (dead || opened) return;
      opened = true;
      remember();
      setOpening(true);
      tl?.kill();
      gsap.set(wrap.current, { opacity: 1, scale: 1, clearProps: "filter" });
      gsap.set(cover.current, { opacity: 0 });
      tl = gsap
        .timeline({
          onComplete: () => {
            html.style.overflow = "";
            setDone(true);
          },
        })
        .to(prog.current, { pull: 1, duration: 0.35, ease: "power2.out" }, 0)
        .to(
          prog.current,
          { open: 1, duration: 1.6, ease: "power2.inOut" },
          0.25,
        )
        .to(
          prog.current,
          { pull: 0, duration: 1, ease: "elastic.out(1, 0.45)" },
          0.4,
        )
        .to(prog.current, { lift: 1, duration: 1.8, ease: "power3.inOut" }, 1.4)
        .call(finish, [], 2.6);
      tlRef.current = tl;
    };
    return () => {
      dead = true;
      tl?.kill();
      html.style.overflow = "";
    };
  }, []);

  if (done) return null;
  return (
    <div
      ref={box}
      className="fixed inset-0 z-[100] cursor-pointer touch-none select-none"
      onPointerDown={(e) => {
        if (opening) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { y: e.clientY, moved: 0 };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || opening) return;
        const dy = e.clientY - d.y;
        d.moved = Math.max(d.moved, Math.abs(dy));
        // the pull follows the finger / mouse
        prog.current.pull = Math.min(
          1,
          Math.max(0, dy / (window.innerHeight * 0.2)),
        );
      }}
      onPointerUp={() => {
        const d = drag.current;
        drag.current = null;
        if (!d) return;
        // a tap, or a long enough pull, opens; a short pull springs back
        if (d.moved < 8 || prog.current.pull > 0.4) openRef.current();
        else
          gsap.to(prog.current, {
            pull: 0,
            duration: 0.8,
            ease: "elastic.out(1, 0.45)",
          });
      }}
      onPointerCancel={() => {
        drag.current = null;
        prog.current.pull = 0;
      }}
    >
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
      {!opening && (
        <button
          type="button"
          // mouse and touch are handled above; this covers the keyboard
          onClick={(e) => e.detail === 0 && openRef.current()}
          className="animate-fade-late absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#c4a15a] bg-charcoal/80 px-4 py-2 text-xs tracking-wide text-ivory backdrop-blur"
        >
          Pull the cord or tap to open
        </button>
      )}
    </div>
  );
}
