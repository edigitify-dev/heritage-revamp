"use client";
import { useState } from "react";
const stripes = { backgroundImage:"repeating-linear-gradient(#d8ccb6 0 24px,rgba(255,255,255,.18) 24px 48px)" };
export default function Zebra() {
  const [v, setV] = useState(50);
  return (
    <section className="wrap grid items-center gap-10 py-16 md:py-28 md:grid-cols-2">
      <div className="photo relative aspect-[4/5] overflow-hidden" style={{ backgroundImage:"url(/images/zebra.webp)" }}>
        <div className="absolute inset-0" style={stripes} />
        <div className="absolute inset-0" style={{ ...stripes, backgroundPositionY:`${v * .24}px` }} />
      </div>
      <div>
        <h2 className="h2">Light, controlled beautifully.</h2>
        <p className="my-6 max-w-md">Zebra blinds layer sheer and solid bands. Slide one past the other to move from daylight to privacy.</p>
        <input type="range" min={0} max={100} value={v} onChange={e => setV(+e.target.value)} aria-label="Light to privacy" className="w-full max-w-md accent-forest" />
        <div className="mb-8 flex max-w-md justify-between text-sm"><span>More light</span><span>More privacy</span></div>
        <a href="/shop/zebra-blinds" className="btn">Explore zebra blinds</a>
      </div>
    </section>
  );
}
