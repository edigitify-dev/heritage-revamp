"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { addLine, money, unitPrice } from "../lib/cart";

export default function AddToCart({ slug, name, price, colour, className = "" }: { slug: string; name: string; price: number; colour?: string; className?: string }) {
  const box = useRef<HTMLDialogElement>(null);
  const [done, setDone] = useState(false);
  const [w, setW] = useState("");
  const [h, setH] = useState("");
  function add(e: React.FormEvent) {
    e.preventDefault();
    const options = [colour && `Colour: ${colour}`, `${w} × ${h} cm`].filter(Boolean).join(", ");
    addLine({ slug, name, options, qty: 1, unit: unitPrice(price, +w, +h) });
    setDone(true);
  }
  return (<>
    <button type="button" className={`solid lift cursor-pointer px-5 py-3 text-sm ${className}`} onClick={() => { setDone(false); box.current?.showModal(); }}>Add to cart</button>
    <dialog ref={box} aria-label={`Add ${name} to cart`} onKeyDown={(e) => e.stopPropagation()} className="m-auto w-[min(92vw,26rem)] bg-ivory p-7 text-left text-char backdrop:bg-black/70">
      <h2 className="font-display text-3xl">{name}</h2>
      {done ? (<div className="enter mt-4 space-y-4" role="status">
        <p>Added to your cart.</p>
        <Link href="/cart" className="solid block py-3 text-center">View cart</Link>
        <button type="button" className="w-full border border-sand py-3" onClick={() => box.current?.close()}>Continue shopping</button>
      </div>) : (<form onSubmit={add} className="mt-4 space-y-5">
        <p className="text-sm">Enter your window size to get the right price.</p>
        <div className="grid grid-cols-2 gap-4">
          <label className="text-sm">Width (cm)<input className="field" type="number" min={20} max={600} required value={w} onChange={(e) => setW(e.target.value)} /></label>
          <label className="text-sm">Height (cm)<input className="field" type="number" min={20} max={600} required value={h} onChange={(e) => setH(e.target.value)} /></label>
        </div>
        <p className="font-display text-3xl">{w && h ? money(unitPrice(price, +w, +h)) : `From ${money(price)}`}</p>
        <button className="solid w-full py-3">Add to cart</button>
        <button type="button" className="w-full text-sm underline" onClick={() => box.current?.close()}>Cancel</button>
      </form>)}
    </dialog>
  </>);
}
