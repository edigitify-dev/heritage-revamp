"use client";
import { useSyncExternalStore } from "react";
import { CUR } from "./products";

export type Line = {
  id: string;
  slug: string;
  name: string;
  options: string;
  qty: number;
  unit: number;
};
export const unitPrice = (base: number, w: number, h: number) =>
  Math.round(base * Math.max(1, (w * h) / 12000));
export const money = (n: number) => `${CUR}${n.toLocaleString("en-US")}`;

const KEY = "cart";
const EMPTY: Line[] = [];
let cache: Line[] | null = null;
const subs = new Set<() => void>();
const read = () => {
  if (!cache) {
    try {
      cache = JSON.parse(localStorage.getItem(KEY) || "[]") as Line[];
    } catch {
      cache = [];
    }
  }
  return cache;
};
const write = (next: Line[]) => {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked */
  }
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  const other = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      f();
    }
  };
  subs.add(f);
  addEventListener("storage", other);
  return () => {
    subs.delete(f);
    removeEventListener("storage", other);
  };
};

export function addLine(line: Omit<Line, "id">) {
  const id = `${line.slug}|${line.options}`;
  const list = read();
  write(
    list.some((l) => l.id === id)
      ? list.map((l) => (l.id === id ? { ...l, qty: l.qty + line.qty } : l))
      : [...list, { ...line, id }],
  );
}
export const setQty = (id: string, qty: number) =>
  write(
    qty < 1
      ? read().filter((l) => l.id !== id)
      : read().map((l) => (l.id === id ? { ...l, qty } : l)),
  );
export const clearCart = () => write([]);

export function useCart() {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((n, l) => n + l.qty * l.unit, 0),
  };
}
