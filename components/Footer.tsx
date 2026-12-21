import Link from "next/link";
const cols = [
  ["Explore", [["Collections","/shop"],["Our work","/our-work"],["Contact","/contact"]]],
  ["Popular blinds", [["Zebra","/shop/zebra-blinds"],["Roller","/shop/roller-blinds"],["Wooden","/shop/wooden-blinds"],["Roman","/shop/roman-blinds"]]],
  ["Get started", [["Book a consultation","/book-consultation"],["Your cart","/cart"]]],
] as const;
export default function Footer() {
  return (<footer className="wrap bg-forest pb-8 pt-20 text-ivory">
    <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ivory/20 pb-14">
      <h2 className="h2 max-w-xl">Not sure what suits your space?</h2><Link href="/book-consultation" className="btn">Book a consultation</Link></div>
    <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
      <div><p className="font-display text-4xl">Heritage</p><p className="mt-1 text-sm">Window Solutions</p><p className="mt-5 max-w-xs text-sm opacity-70">Made-to-measure blinds, chosen with care and fitted to your windows.</p></div>
      {cols.map(([title, links]) => (<nav key={title} aria-label={title}><h3 className="mb-4 font-display text-xl text-gold">{title}</h3>
        <ul className="space-y-3 text-sm">{links.map(([t, h]) => <li key={h}><Link href={h} className="line">{t}</Link></li>)}</ul></nav>))}
    </div>
    <p className="border-t border-ivory/20 pt-6 text-xs opacity-60">© {new Date().getFullYear()} Heritage Window Solutions. All rights reserved.</p>
  </footer>);
}
