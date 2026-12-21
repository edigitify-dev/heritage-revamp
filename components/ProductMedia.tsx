"use client";
import { useState } from "react";
export default function ProductMedia({
  main,
  name,
}: {
  main: string;
  name: string;
}) {
  const views = [
    [main, "Product", ""],
    [main, "Close-up", "scale-[2.2]"],
    ["/images/room-1.webp", "Room inspiration", ""],
    ["/images/room-2.webp", "Room inspiration", ""],
  ];
  const [i, setI] = useState(0);
  const [img, label, zoom] = views[i];
  return (
    <div className="lg:sticky lg:top-32 lg:h-fit">
      <figure className="relative h-[60svh] overflow-hidden bg-sand lg:h-[68svh]">
        <img
          key={i}
          src={img}
          alt={`${name}: ${label}`}
          className={`enter size-full object-cover ${zoom}`}
        />
        <figcaption className="absolute bottom-3 left-3 bg-ivory px-3 py-1 text-xs">
          {label}
        </figcaption>
      </figure>
      <div className="mt-3 grid grid-cols-4 gap-3">
        {views.map(([s, l, z], n) => (
          <button
            key={n}
            onClick={() => setI(n)}
            aria-label={`Show ${l} view ${n + 1}`}
            aria-pressed={i === n}
            className={`lift aspect-square overflow-hidden border-2 ${i === n ? "border-forest" : "border-transparent"}`}
          >
            <img src={s} alt="" className={`size-full object-cover ${z}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
