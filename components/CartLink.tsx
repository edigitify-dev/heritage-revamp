"use client";
import Link from "next/link";
import { useCart } from "../lib/cart";
export default function CartLink() {
  const { count } = useCart();
  return (<Link href="/cart" aria-label={`Cart, ${count} items`} className="relative grid size-11 place-items-center">
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M5 8h14l-1 13H6L5 8zM9 8V6a3 3 0 016 0v2" /></svg>
    {count > 0 && <span key={count} className="enter absolute right-0 top-0 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-xs text-char">{count}</span>}
  </Link>);
}
