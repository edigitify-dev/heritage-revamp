import Link from "next/link";
const cols = [
  [
    "Explore",
    [
      ["Collections", "/shop"],
      ["Our work", "/our-work"],
      ["Contact", "/contact"],
    ],
  ],
  [
    "Popular blinds",
    [
      ["Zebra", "/shop/zebra-blinds"],
      ["Roller", "/shop/roller-blinds"],
      ["Wooden", "/shop/wooden-blinds"],
      ["Roman", "/shop/roman-blinds"],
    ],
  ],
  [
    "Get started",
    [
      ["Book a consultation", "/book-consultation"],
      ["Your cart", "/cart"],
    ],
  ],
] as const;
export default function Footer() {
  return (
    <footer className="wrap overflow-hidden bg-cocoa-deep pb-8 pt-20 text-beige md:pt-28">
      {/* invitation, framed by the arched window */}
      <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="hero-title text-5xl leading-none md:text-7xl">
            Not sure what suits
          </h2>
          <p className="footer-script text-6xl text-gold md:text-8xl">
            your space?
          </p>
          <p className="mt-4 max-w-md opacity-80">
            Tell us about your windows and we will help you choose the right
            blind.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/book-consultation"
              className="rounded-md bg-[#efd7b0] px-6 py-3 text-sm font-semibold text-cocoa-deep transition-colors hover:bg-beige"
            >
              Book a Consultation
            </Link>
            <Link
              href="/shop"
              className="rounded-md border border-beige/40 px-6 py-3 text-sm transition-colors hover:bg-beige/10"
            >
              Explore Collections
            </Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-sm rounded-t-full border border-gold/50 p-3">
          <div
            role="img"
            aria-label="Living room with blinds in warm light"
            className="aspect-[4/5] rounded-t-full bg-cover bg-center"
            style={{ backgroundImage: "url(/images/room-1.webp)" }}
          />
        </div>
      </div>

      <div className="mx-auto mt-20 grid max-w-7xl gap-10 border-t border-gold/30 pt-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <p className="max-w-xs text-sm opacity-70">
          Made-to-measure blinds, chosen with care and fitted to your windows.
        </p>
        {cols.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h3 className="hero-title mb-4 text-xl text-gold">{title}</h3>
            <ul className="space-y-3 text-sm">
              {links.map(([t, h]) => (
                <li key={h}>
                  <Link href={h} className="line">
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* the name behind a blind: the slats open on hover */}
      <p className="footer-mark hero-title mt-16">HERITAGE</p>
      <p className="mt-2 text-center text-xs uppercase tracking-[0.6em] opacity-70">
        Window Solutions
      </p>

      <p className="mt-10 border-t border-beige/15 pt-6 text-center text-xs opacity-60">
        © {new Date().getFullYear()} Heritage Window Solutions. All rights
        reserved.
      </p>
    </footer>
  );
}
