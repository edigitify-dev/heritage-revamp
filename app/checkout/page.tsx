"use client";
import Link from "next/link";
import { useState } from "react";
import Nav from "../../components/Nav";
import { clearCart, money, useCart } from "../../lib/cart";
const fields = [
  ["name", "Full name", "text", "name"],
  ["email", "Email", "email", "email"],
  ["phone", "Phone", "tel", "tel"],
  ["address", "Address", "text", "street-address"],
  ["city", "City", "text", "address-level2"],
  ["postcode", "Postcode", "text", "postal-code"],
];
export default function Page() {
  const { lines, subtotal } = useCart();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  async function place(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const customer = Object.fromEntries(new FormData(e.currentTarget));
    setState("sending");
    const res = await fetch("/api/enquiry", {
      method: "POST",
      body: JSON.stringify({ type: "order", customer, lines, subtotal }),
    }).catch(() => null);
    if (res?.ok) {
      clearCart();
      setState("done");
    } else setState("error");
  }
  return (
    <>
      <Nav />
      <main className="wrap pb-28 pt-36 md:pt-44">
        <h1 className="h2 mb-10">
          {state === "done" ? "Thank you for your order" : "Checkout"}
        </h1>
        {state === "done" ? (
          <div className="enter">
            <p className="mb-6">
              We have your order and will contact you to confirm sizes, delivery
              and payment.
            </p>
            <Link href="/shop" className="btn">
              Continue shopping
            </Link>
          </div>
        ) : !lines.length ? (
          <div>
            <p className="mb-6">Your cart is empty.</p>
            <Link href="/shop" className="btn">
              View products
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1fr_24rem]">
            <form onSubmit={place} className="space-y-5">
              <h2 className="font-display text-3xl">Delivery details</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {fields.map(([n, label, type, auto]) => (
                  <label key={n} className="text-sm">
                    {label}
                    <input
                      className="field"
                      name={n}
                      type={type}
                      autoComplete={auto}
                      required
                    />
                  </label>
                ))}
              </div>
              <label className="block text-sm">
                Order notes (optional)
                <textarea className="field" name="notes" rows={3} />
              </label>
              <p className="border border-sand p-4 text-sm">
                No payment is taken online. We arrange payment when we confirm
                your order.
              </p>
              <button
                className="solid lift w-full py-4"
                disabled={state === "sending"}
              >
                {state === "sending" ? "Placing order…" : "Place order"}
              </button>
              {state === "error" && (
                <p role="alert">
                  Your order was not sent. Your cart is saved, so please try
                  again.
                </p>
              )}
            </form>
            <aside className="h-fit bg-beige p-7 lg:sticky lg:top-32">
              <h2 className="font-display text-3xl">Your order</h2>
              {lines.map((l) => (
                <div
                  key={l.id}
                  className="flex justify-between gap-4 border-b border-sand py-3 text-sm"
                >
                  <p>
                    {l.name} × {l.qty}
                    <span className="block opacity-70">{l.options}</span>
                  </p>
                  <p>{money(l.unit * l.qty)}</p>
                </div>
              ))}
              <p className="mt-4 flex justify-between font-display text-2xl">
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </p>
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
