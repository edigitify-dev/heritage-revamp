"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { scroller } from "../lib/scroll";
import Nav from "../components/Nav";
import Hero from "../components/Hero";
import Zebra from "../components/Zebra";
import Split from "../components/Split";
import RoomStage from "../components/RoomStage";
import BlindsShowroom from "../components/BlindsShowroom";

// Photo on top, painted light underneath so it still looks finished without images
const art = (n: string, a = "#e9c999", b = "#4b5a4c") => ({
  backgroundImage: `url(/images/${n}.webp), linear-gradient(160deg,${a},${b})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
});
const story =
  "A room is never just one colour. It changes with every hour, and the right blind lets you decide how.";

export default function Home() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        wide: "(min-width: 768px)",
        fine: "(hover: hover) and (pointer: fine)",
      },
      (ctx) => {
        const { motion, wide, fine } = ctx.conditions!;
        if (!motion) return;
        // One clock for everything: Lenis is driven by GSAP's ticker so scroll
        // position and ScrollTrigger always update in the same frame.
        const lenis = new Lenis({
          autoRaf: false,
          lerp: 0.085,
          smoothWheel: true,
        });
        const tick = (t: number) => lenis.raf(t * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        // without this GSAP "catches up" after a slow frame by jumping ahead,
        // which shows up as stutter on scroll
        gsap.ticker.lagSmoothing(0);
        scroller.lenis = lenis;
        // the loader owns the page until it fires "loader-done"
        const go = () => lenis.start();
        if (document.documentElement.dataset.loaded !== "1") {
          lenis.stop();
          window.addEventListener("loader-done", go, { once: true });
        }

        gsap.fromTo(
          ".word",
          { opacity: 0.12 },
          {
            opacity: 1,
            stagger: 0.1,
            scrollTrigger: {
              trigger: ".story",
              start: "top 75%",
              end: "bottom 55%",
              scrub: true,
            },
          },
        );

        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".day",
              start: "top top",
              end: "+=200%",
              pin: true,
              scrub: true,
            },
          })
          .fromTo(
            ".sun",
            { left: "5%", top: "60%" },
            { left: "45%", top: "8%", ease: "none" },
          )
          .to(".tint", { backgroundColor: "#b8642a66" })
          .to(".sun", { left: "85%", top: "65%", ease: "none" }, "<")
          .to(".tint", { backgroundColor: "#101c30cc" });

        if (wide)
          gsap.utils.toArray<HTMLElement>(".col").forEach((c, i) =>
            gsap.fromTo(
              c,
              { y: i === 1 ? -80 : 80 },
              {
                y: i === 1 ? 80 : -80,
                ease: "none",
                scrollTrigger: { trigger: ".gallery", scrub: true },
              },
            ),
          );

        /* ---------- premium reveals ---------- */
        // headlines: each word rises out of its own mask
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          gsap.from(el.querySelectorAll(".sw-i"), {
            yPercent: 120,
            rotate: 3,
            duration: 1.3,
            ease: "power4.out",
            stagger: 0.06,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });
        // images: the frame opens up while the picture settles back from a slight zoom
        gsap.utils.toArray<HTMLElement>("[data-img]").forEach((el) => {
          gsap
            .timeline({
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            })
            .fromTo(
              el,
              { clipPath: "inset(16% 10% 16% 10%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.6,
                ease: "expo.out",
              },
              0,
            )
            .fromTo(
              el.firstElementChild,
              { scale: 1.3 },
              { scale: 1, duration: 2, ease: "expo.out" },
              0,
            );
        });
        // everything else: a soft staggered rise (batched so neighbours arrive together)
        gsap.set("[data-up]", { autoAlpha: 0, y: 48 });
        ScrollTrigger.batch("[data-up]", {
          start: "top 92%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, {
              autoAlpha: 1,
              y: 0,
              duration: 1.2,
              ease: "power3.out",
              stagger: 0.12,
              clearProps: "transform",
            }),
        });
        // buttons lean slightly toward the pointer
        const lean: Array<() => void> = [];
        if (fine)
          gsap.utils.toArray<HTMLElement>(".btn").forEach((b) => {
            const x = gsap.quickTo(b, "x", { duration: 0.6, ease: "power3" });
            const y = gsap.quickTo(b, "y", { duration: 0.6, ease: "power3" });
            const move = (e: PointerEvent) => {
              const r = b.getBoundingClientRect();
              x((e.clientX - r.left - r.width / 2) * 0.22);
              y((e.clientY - r.top - r.height / 2) * 0.32);
            };
            const leave = () => {
              x(0);
              y(0);
            };
            b.addEventListener("pointermove", move);
            b.addEventListener("pointerleave", leave);
            lean.push(() => {
              b.removeEventListener("pointermove", move);
              b.removeEventListener("pointerleave", leave);
            });
          });

        return () => {
          lean.forEach((off) => off());
          window.removeEventListener("loader-done", go);
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          scroller.lenis = null;
          lenis.destroy();
        };
      },
    );
    return () => mm.revert();
  }, []);

  return (
    <main ref={root} className="overflow-x-clip">
      <div className="progress" aria-hidden="true" />
      <Nav />
      <Hero />

      <section className="story wrap py-20 md:py-40">
        <p className="h2 max-w-5xl">
          {story.split(" ").map((w, i) => (
            <span key={i} className="word">
              {w}{" "}
            </span>
          ))}
        </p>
      </section>
      <BlindsShowroom />

      <RoomStage />

      <section className="gallery wrap overflow-hidden py-16 md:py-32">
        <Split text="Spaces that speak softly." className="h2 mb-10 md:mb-24" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-8">
          {[0, 1, 2].map((c) => (
            <div
              key={c}
              className={`col space-y-3 md:space-y-8 ${c === 2 ? "max-md:col-span-2 max-md:grid max-md:grid-cols-2 max-md:gap-3 max-md:space-y-0" : ""}`}
            >
              {[1, 2].map((r) => (
                <div
                  key={r}
                  data-img
                  className={`group overflow-hidden ${(c + r) % 2 ? "aspect-[3/4]" : "aspect-square"}`}
                >
                  <div className="h-full w-full">
                    <div
                      className="zoom h-full w-full"
                      style={art(`project-${c * 2 + r}`)}
                    />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <ul className="wrap grid grid-cols-2 gap-6 border-y border-sand py-10 font-display text-2xl md:grid-cols-4">
        {[
          "Made to measure",
          "Thoughtful materials",
          "Quality craftsmanship",
          "Professional installation",
        ].map((t) => (
          <li key={t} data-up>
            {t}
          </li>
        ))}
      </ul>
    </main>
  );
}
