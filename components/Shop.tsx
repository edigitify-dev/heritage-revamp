"use client";
import { useState } from "react";
import { CUR, products } from "../lib/products";
import ProductCard from "./ProductCard";
const groups = { type: ["Fabric","Slatted","Natural","Motorised","Outdoor"], light: ["Filtering","Adjustable","Blackout"], room: ["Living","Bedroom","Kitchen","Office","Outdoor"] };
const titles = { type: "Style", light: "Light control", room: "Room" };
type G = keyof typeof groups;
const none = { type: [] as string[], light: [] as string[], room: [] as string[] };
export default function Shop() {
  const [f, setF] = useState(none);
  const [max, setMax] = useState(200);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");
  const [open, setOpen] = useState(false);
  const toggle = (g: G, v: string) => setF({ ...f, [g]: f[g].includes(v) ? f[g].filter(x => x !== v) : [...f[g], v] });
  const clear = () => { setF(none); setMax(200); setQ(""); };
  const list = products.filter(p => p.price <= max && p.name.toLowerCase().includes(q.trim().toLowerCase())
    && (!f.type.length || f.type.includes(p.type)) && (!f.light.length || f.light.includes(p.light))
    && (!f.room.length || p.rooms.some(r => f.room.includes(r))));
  if (sort !== "featured") list.sort((a, b) => sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : a.name.localeCompare(b.name));
  return (<div className="grid gap-10 lg:grid-cols-[15rem_1fr]">
    <aside className="h-fit lg:sticky lg:top-32">
      <button className="w-full border border-sand py-3 lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide filters" : "Show filters"}</button>
      <div className={`${open ? "" : "hidden"} mt-5 space-y-7 lg:mt-0 lg:block`}>
        <input className="field" type="search" placeholder="Search blinds" aria-label="Search blinds" value={q} onChange={e => setQ(e.target.value)} />
        {(Object.keys(groups) as G[]).map(g => (<fieldset key={g} className="border-t border-sand pt-4"><legend className="pr-3 font-display text-xl">{titles[g]}</legend>
          {groups[g].map(v => (<label key={v} className="flex cursor-pointer items-center gap-3 py-1 text-sm transition-all hover:translate-x-1">
            <input type="checkbox" className="size-4 accent-forest" checked={f[g].includes(v)} onChange={() => toggle(g, v)} />{v}</label>))}
        </fieldset>))}
        <label className="block border-t border-sand pt-4 text-sm">Starting price up to {CUR}{max}
          <input type="range" min={60} max={200} step={10} value={max} onChange={e => setMax(+e.target.value)} className="mt-3 w-full accent-forest" /></label>
        <button className="line text-sm" onClick={clear}>Clear all filters</button>
      </div>
    </aside>
    <div>
      <div className="mb-6 flex items-center justify-between gap-4 text-sm"><p role="status">{list.length} {list.length === 1 ? "product" : "products"}</p>
        <label>Sort by <select value={sort} onChange={e => setSort(e.target.value)} className="border border-sand bg-transparent p-2">
          <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name</option></select></label></div>
      {list.length ? <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">{list.map(p => <div key={p.slug} className="enter"><ProductCard p={p} /></div>)}</div>
        : <div className="py-24 text-center"><p className="mb-4">No blinds match these filters.</p><button className="btn" onClick={clear}>Clear all filters</button></div>}
    </div>
  </div>);
}
