import Link from "next/link";
import AddToCart from "./AddToCart";
import { CUR, Product, src } from "../lib/products";
export default function ProductCard({ p }: { p: Product }) {
  return (<div><Link href={`/shop/${p.slug}`} className="card group block">
    <div className="relative aspect-[4/5] overflow-hidden bg-sand">
      <img src={src(p.image)} alt={`${p.name} blinds`} loading="lazy" className="size-full object-cover" />
      <span className="absolute inset-x-3 bottom-3 translate-y-3 bg-ivory py-3 text-center text-sm opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">View details</span>
    </div>
    <div className="mt-4 flex items-baseline justify-between gap-3"><h3 className="font-display text-2xl">{p.name}</h3><p className="whitespace-nowrap text-sm">From {CUR}{p.price}</p></div>
    <p className="mt-1 text-sm opacity-70">{p.light} light · {p.type}</p>
  </Link>
    <AddToCart slug={p.slug} name={`${p.name} blinds`} price={p.price} className="mt-3 w-full" />
  </div>);
}
