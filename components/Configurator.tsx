"use client";
import { useState } from "react";
import { addLine, unitPrice } from "../lib/cart";
import { CUR } from "../lib/products";
const colours = [["Ivory","#e9e3d3"],["Beige","#cdbb9c"],["Grey","#a6a39c"],["Charcoal","#3b3c3f"]];
const choices = { Mount: ["Inside frame","Outside frame"], Operation: ["Manual","Motorised"] };
export default function Configurator({ slug, name, price }: { slug: string; name: string; price: number }) {
  const [added, setAdded] = useState(false);
  const [colour, setColour] = useState("Ivory");
  const [size, setSize] = useState({ w: "", h: "" });
  const [qty, setQty] = useState(1);
  const area = Number(size.w) * Number(size.h);
  const total = unitPrice(price, Number(size.w), Number(size.h)) * qty;
  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const item = Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>;
    const options = `${Object.entries(item).filter(([k]) => !/Width|Height/.test(k)).map(([k, v]) => `${k}: ${v}`).join(", ")}, ${size.w} × ${size.h} cm`;
    addLine({ slug, name, options, qty, unit: total / qty });
    setAdded(true);
  }
  return (<form onSubmit={add} className="mt-8 space-y-7">
    <fieldset><legend className="mb-3">Colour: {colour}</legend><div className="flex gap-3">{colours.map(([n, hex]) => (
      <label key={n} title={n} className="cursor-pointer"><input type="radio" name="Colour" value={n} checked={colour === n} onChange={() => setColour(n)} className="peer sr-only" aria-label={n} />
        <span style={{ background: hex }} className="block size-10 rounded-full ring-forest ring-offset-4 ring-offset-ivory transition hover:scale-110 peer-checked:ring-2 peer-focus-visible:outline-2" /></label>))}</div></fieldset>
    {Object.entries(choices).map(([label, opts]) => (<fieldset key={label}><legend className="mb-3">{label}</legend><div className="flex flex-wrap gap-2">{opts.map((o, i) => (
      <label key={o} className="cursor-pointer"><input type="radio" name={label} value={o} defaultChecked={!i} className="peer sr-only" />
        <span className="block border border-sand px-4 py-2 text-sm transition peer-checked:bg-forest peer-checked:text-ivory peer-focus-visible:outline-2">{o}</span></label>))}</div></fieldset>))}
    <div className="grid grid-cols-2 gap-5">{(["w","h"] as const).map(k => (<label key={k}>{k === "w" ? "Width" : "Height"} (cm)
      <input className="field" type="number" name={k === "w" ? "Width (cm)" : "Height (cm)"} min={20} max={600} required value={size[k]} onChange={e => setSize({ ...size, [k]: e.target.value })} /></label>))}</div>
    <div className="flex items-center justify-between border-y border-sand py-4">
      <div className="flex items-center gap-4"><button type="button" aria-label="Decrease quantity" className="size-9 border border-sand" onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span aria-live="polite">{qty}</span><button type="button" aria-label="Increase quantity" className="size-9 border border-sand" onClick={() => setQty(qty + 1)}>+</button></div>
      <p className="text-right text-sm">{area ? "Estimate" : "From"}<span key={total} className="enter block font-display text-3xl">{CUR}{total}</span></p></div>
    <button className="solid lift w-full py-4">Add to cart</button>
    <p role="status" className="min-h-6 text-sm">{added && <span className="enter">Added to your cart. <a href="/cart" className="underline">View cart</a></span>}</p>
  </form>);
}
