"use client";
import CartLink from "./CartLink";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  ["Collections", "/shop"],
  ["Our Work", "/our-work"],
  ["Book a Consultation", "/book-consultation"],
  ["Contact", "/contact"],
] as const;

const collections = ["Zebra", "Roller", "Wooden", "Roman"];
const ease = "cubic-bezier(.76,0,.24,1)";
const pop = "cubic-bezier(.2,.7,.2,1)";

export default function Nav() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [deep, setDeep] = useState(false); // footage is playing: let the bar go see-through
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // the bar changes once the pinned hero has been left
    const f = () => {
      const bottom =
        document.getElementById("hero")?.getBoundingClientRect().bottom ?? 0;
      setScrolled(bottom <= innerHeight * 0.95);
      setDeep(window.scrollY > innerHeight * 0.2);
    };
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, [pathname]);

  // close after navigating
  useEffect(() => setOpen(false), [pathname]);

  // close on Escape and when the screen grows to desktop size
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 768px)");
    const grow = () => mq.matches && setOpen(false);
    addEventListener("keydown", key);
    mq.addEventListener("change", grow);
    return () => {
      removeEventListener("keydown", key);
      mq.removeEventListener("change", grow);
    };
  }, []);

  // lock page scroll behind the open menu
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // hero state: dark glass bar on desktop, see-through on mobile
  const hero = home && !scrolled && !open;
  const delay = (ms: number) => ({ transitionDelay: open ? `${ms}ms` : "0ms" });

  return (
    <>
      <header
        className={`wrap fixed inset-x-0 top-0 z-50 flex h-[4.5rem] items-center justify-between transition-[background-color,color,box-shadow] duration-500 md:h-[clamp(4.5rem,10svh,7.5rem)] ${
          open
            ? "text-ivory"
            : hero
              ? "text-char md:text-[#f4e9d6]"
              : "bg-ivory text-char"
        }`}
      >
        {/* hero bar backgrounds (desktop). Solid at the very top for legibility
            over the bright wall, then a soft fade so the footage stays clear. */}
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(180deg,#3b2d20f5,#4b3b2be6)] shadow-[0_1px_0_#ffffff14] transition-opacity duration-500 md:block ${
            hero && !deep ? "opacity-100" : "opacity-0"
          }`}
        />
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-[140%] bg-[linear-gradient(180deg,#120c06a6,#120c0640_60%,transparent)] transition-opacity duration-500 md:block ${
            hero && deep ? "opacity-100" : "opacity-0"
          }`}
        />
        <Link href="/" aria-label="Heritage Window Solutions, home">
          <img
            src="/images/logo.webp"
            alt="Heritage Window Solutions"
            width={300}
            height={67}
            className="h-9 w-auto"
          />
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-5 text-[0.95rem] md:flex lg:gap-10"
        >
          {links.map(([t, h]) => (
            <Link
              key={h}
              href={h}
              aria-current={pathname === h ? "page" : undefined}
              className="line"
            >
              {t}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <CartLink />
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative grid size-11 place-items-center rounded-2xl border border-current/30 md:hidden"
          >
            {[0, 1].map((i) => (
              <span
                key={i}
                className="absolute h-px w-5 bg-current transition-transform duration-500"
                style={{
                  transitionTimingFunction: ease,
                  transform: open
                    ? `rotate(${i ? -45 : 45}deg)`
                    : `translateY(${i ? 3.5 : -3.5}px)`,
                }}
              />
            ))}
          </button>
        </div>
      </header>

      {/* full-screen menu: grows out of the menu button */}
      <div
        id="mobile-menu"
        data-lenis-prevent
        inert={!open}
        aria-hidden={!open}
        className={`fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-[radial-gradient(120%_70%_at_85%_0%,#6e5236,#2a1f10_55%,#1d150a)] text-ivory transition-[clip-path] duration-[850ms] md:hidden ${
          open ? "" : "pointer-events-none"
        }`}
        style={{
          transitionTimingFunction: ease,
          clipPath: `circle(${open ? "150%" : "0%"} at calc(100% - 2.6rem) 2.25rem)`,
        }}
      >
        {/* soft arch echoing the hero */}
        <div className="pointer-events-none absolute -bottom-20 -right-24 h-[62svh] w-[78vw] rounded-t-full border border-[#ffe2b4]/15 shadow-[inset_0_0_60px_#ffd59a14]" />
        <div className="pointer-events-none absolute -bottom-20 -right-24 h-[62svh] w-[78vw] scale-[.82] rounded-t-full border border-[#ffe2b4]/10" />

        <div className="wrap relative flex min-h-full flex-col pb-8 pt-28">
          <p
            className="text-[0.65rem] tracking-[.3em] text-[#f1bd78] transition-opacity duration-700"
            style={{ opacity: open ? 1 : 0, ...delay(250) }}
          >
            MENU
          </p>

          <ul className="mt-4">
            {links.map(([t, h], i) => {
              const active = pathname === h;
              return (
                <li key={h} className="relative overflow-hidden">
                  <Link
                    href={h}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 py-[1.1rem]"
                  >
                    <span
                      className="block w-6 text-xs tabular-nums text-[#f1bd78]/80 transition-transform duration-700"
                      style={{
                        transitionTimingFunction: pop,
                        transform: open ? "none" : "translateY(120%)",
                        ...delay(320 + i * 70),
                      }}
                    >
                      0{i + 1}
                    </span>
                    <span
                      className={`block font-display text-[clamp(1.8rem,8.4vw,2.5rem)] leading-[1.05] transition-transform duration-700 ${
                        active ? "italic text-[#f1bd78]" : ""
                      }`}
                      style={{
                        transitionTimingFunction: pop,
                        transform: open ? "none" : "translateY(120%)",
                        ...delay(320 + i * 70),
                      }}
                    >
                      {t}
                    </span>
                  </Link>
                  <span
                    className="absolute inset-x-0 bottom-0 h-px origin-left bg-ivory/20 transition-transform duration-700"
                    style={{
                      transitionTimingFunction: pop,
                      transform: open ? "scaleX(1)" : "scaleX(0)",
                      ...delay(380 + i * 70),
                    }}
                  />
                </li>
              );
            })}
          </ul>

          <div
            className="mt-auto pt-10 transition-all duration-700"
            style={{
              transitionTimingFunction: pop,
              opacity: open ? 1 : 0,
              transform: open ? "none" : "translateY(16px)",
              ...delay(750),
            }}
          >
            <p className="text-[0.65rem] tracking-[.3em] text-[#f1bd78]">
              COLLECTIONS
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-display text-xl text-ivory/75">
              {collections.map((n) => (
                <Link
                  key={n}
                  href={`/shop/${n.toLowerCase()}-blinds`}
                  onClick={() => setOpen(false)}
                  className="transition-colors hover:text-ivory"
                >
                  {n}
                </Link>
              ))}
            </div>
            <p className="mt-8 text-xs tracking-[.14em] text-ivory/50">
              PREMIUM WINDOW SOLUTIONS
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
