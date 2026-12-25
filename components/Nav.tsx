"use client";
import CartLink from "./CartLink";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Instrument_Serif } from "next/font/google";
import { ArrowRight } from "lucide-react";
import { products, src } from "../lib/products";

const links = [
  ["Collections", "/shop"],
  ["Our Work", "/our-work"],
  ["Book a Consultation", "/book-consultation"],
  ["Contact", "/contact"],
] as const;

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400" });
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
  // highlight the section we are in; Collections when we are not in any of them
  const current = Math.max(
    0,
    links.findIndex(([, h]) => pathname.startsWith(h)),
  );
  const delay = (ms: number) => ({ transitionDelay: open ? `${ms}ms` : "0ms" });

  return (
    <>
      <header
        className={`wrap fixed inset-x-0 top-0 z-50 flex h-[4.5rem] items-center justify-between transition-[background-color,color,box-shadow] duration-500 md:h-[clamp(4.5rem,10svh,7.5rem)] ${
          open ? "text-ivory" : hero ? "text-[#f4e9d6]" : "bg-ivory text-char"
        }`}
      >
        {/* hero bar backgrounds (desktop). Solid at the very top for legibility
            over the bright wall, then a soft fade so the footage stays clear. */}
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(180deg,#3b2d20f5,#4b3b2be6)] shadow-[0_1px_0_#ffffff14] transition-opacity duration-500 md:block ${"opacity-0"}`}
        />
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-[140%] bg-[linear-gradient(180deg,#120c06a6,#120c0640_60%,transparent)] transition-opacity duration-500 md:block ${
            hero ? "opacity-100" : "opacity-0"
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
        className={`fixed inset-0 z-40 overflow-y-auto overflow-x-hidden overscroll-contain bg-[linear-gradient(100deg,#1f130b,#2b1a0f_45%,#4a2f1c)] text-[#f6ecdf] transition-[clip-path] duration-[850ms] md:hidden ${
          open ? "" : "pointer-events-none"
        }`}
        style={{
          transitionTimingFunction: ease,
          clipPath: `circle(${open ? "150%" : "0%"} at calc(100% - 2.6rem) 2.25rem)`,
        }}
      >
        <style>{`
          @keyframes menu-marquee { to { transform: translateX(-50%) } }
          @keyframes menu-sun { to { transform: translate3d(-14px, 10px, 0) } }
          .menu-marquee { animation: menu-marquee ${products.length * 3.2}s linear infinite }
          .menu-marquee-box:active .menu-marquee { animation-play-state: paused }
          @media (prefers-reduced-motion: reduce) {
            .menu-marquee, .menu-sun { animation: none !important }
            .menu-marquee-box { overflow-x: auto }
          }
        `}</style>

        {/* afternoon sun through blinds, falling across the wall */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-[48%] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_75%),linear-gradient(180deg,transparent_10%,#000_40%)] [mask-composite:intersect]"
        >
          <div className="menu-sun absolute -inset-8 bg-[repeating-linear-gradient(155deg,#e2a866_0_26px,transparent_34px_52px,#e2a866_60px)] opacity-60 blur-[5px] [animation:menu-sun_7s_ease-in-out_infinite_alternate]" />
          <div className="absolute inset-y-0 right-[30%] w-4 bg-[#2b1a0f]/70 blur-md" />
        </div>

        <div className="wrap relative flex min-h-full flex-col pb-10 pt-28">
          <p
            className="flex items-center gap-4 text-xs font-semibold tracking-[.3em] text-[#f1bd78] transition-opacity duration-700"
            style={{ opacity: open ? 1 : 0, ...delay(250) }}
          >
            MENU <span className="h-px w-14 bg-[#f1bd78]/40" />
          </p>

          <ul className="mt-6">
            {links.map(([t, h], i) => {
              const on = i === current;
              const slide = {
                transitionTimingFunction: pop,
                transform: open ? "none" : "translateY(160%)",
                ...delay(320 + i * 70),
              };
              return (
                <li key={h} className="relative overflow-hidden">
                  <Link
                    href={h}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === h ? "page" : undefined}
                    className={`flex items-center gap-4 rounded-2xl border px-3 py-4 ${
                      on
                        ? "border-[#e8b57c]/80 bg-[#8a5c38]/30"
                        : "border-transparent"
                    }`}
                  >
                    <span
                      className="w-6 text-sm font-semibold tabular-nums text-[#f1bd78] transition-transform duration-700"
                      style={slide}
                    >
                      0{i + 1}
                    </span>
                    <span
                      className={`${serif.className} flex-1 text-[clamp(1.9rem,9.6vw,3rem)] leading-none transition-transform duration-700`}
                      style={slide}
                    >
                      {t}
                    </span>
                    {on && (
                      <ArrowRight
                        className="size-6 shrink-0"
                        strokeWidth={1.5}
                      />
                    )}
                  </Link>
                  {!on && i + 1 !== current && (
                    <span className="absolute inset-x-0 bottom-0 h-px bg-[#f1bd78]/25" />
                  )}
                </li>
              );
            })}
          </ul>

          <div
            className="mt-auto pt-12 transition-all duration-700"
            style={{
              transitionTimingFunction: pop,
              opacity: open ? 1 : 0,
              transform: open ? "none" : "translateY(16px)",
              ...delay(750),
            }}
          >
            <p className="flex items-center gap-4 text-xs font-semibold tracking-[.3em] text-[#f1bd78]">
              COLLECTIONS <span className="h-px w-14 bg-[#f1bd78]/40" />
            </p>
            {/* every blind type, moving right to left. The list is doubled so it loops without a gap */}
            <div className="menu-marquee-box -mx-[8vw] mt-5 overflow-hidden">
              <div
                className="menu-marquee flex w-max"
                style={{ animationPlayState: open ? undefined : "paused" }}
              >
                {[...products, ...products].map((p, i) => (
                  <Link
                    key={i}
                    href={`/shop/${p.slug}`}
                    onClick={() => setOpen(false)}
                    aria-hidden={i >= products.length}
                    tabIndex={i >= products.length ? -1 : undefined}
                    className="w-[6.5rem] shrink-0 pr-4 text-center"
                  >
                    <img
                      src={src(p.image)}
                      alt=""
                      loading="lazy"
                      className="aspect-square w-full rounded-2xl border border-[#e8b57c]/60 object-cover"
                    />
                    <span
                      className={`${serif.className} mt-2 block text-lg leading-tight`}
                    >
                      {p.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
