"use client";
import { useEffect, useState } from "react";
type Item = Record<string,string>;
export default function QuoteForm({ title }: { title:string }) {
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState("");
  useEffect(() => setItems(JSON.parse(localStorage.getItem("quote") || "[]")), []);
  const save = (list: Item[]) => { setItems(list); localStorage.setItem("quote", JSON.stringify(list)); };
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setStatus("Sending…");
    const body = JSON.stringify({ ...Object.fromEntries(new FormData(e.currentTarget)), items });
    const res = await fetch("/api/quote", { method:"POST", body }).catch(() => null);
    if (res?.ok) { save([]); setStatus("Request sent. We will contact you."); }
    else setStatus("Your request was not sent. Please try again.");
  }
  return (<main className="wrap mx-auto max-w-3xl pb-28 pt-36">
    <h1 className="h2 mb-10">{title}</h1>
    {items.map((it,i) => (<div key={i} className="flex justify-between gap-4 border-t border-sand py-4">
      <p className="text-sm">{Object.entries(it).map(([k,v]) => `${k}: ${v}`).join(", ")}</p>
      <button onClick={() => save(items.filter((_,j) => j !== i))} className="text-sm underline">Remove</button>
    </div>))}
    <form onSubmit={send} className="mt-8 space-y-4">
      <input className="field" name="name" placeholder="Name" required />
      <input className="field" name="phone" type="tel" placeholder="Phone" required />
      <input className="field" name="city" placeholder="City" required />
      <textarea className="field" name="notes" placeholder="Windows, rooms or questions" rows={3} />
      <button className="solid px-8 py-4">Send request</button><p role="status">{status}</p>
    </form>
  </main>);
}
