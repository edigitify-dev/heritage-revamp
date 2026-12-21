"use client";
import Link from "next/link";
import Nav from "../../components/Nav";
import { money, setQty, useCart } from "../../lib/cart";
export default function Page() {
  const { lines, subtotal, count } = useCart();
  return (
    <>
      <Nav />
      <main className="wrap pb-28 pt-36 md:pt-44">
        <h1 className="h2 mb-10">Your cart</h1>
        {!lines.length ? (
          <div className="border border-sand py-20 text-center">
            <p className="mb-6 font-display text-3xl">Your cart is empty</p>
            <Link href="/shop" className="btn">
              View products
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
            <ul>
              {lines.map((l) => (
                <li
                  key={l.id}
                  className="enter flex flex-wrap items-center justify-between gap-4 border-t border-sand py-5"
                >
                  <div>
                    <Link
                      href={`/shop/${l.slug}`}
                      className="line font-display text-2xl"
                    >
                      {l.name}
                    </Link>
                    <p className="text-sm opacity-70">{l.options}</p>
                    <p className="text-sm">{money(l.unit)} each</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      aria-label={`Decrease ${l.name}`}
                      className="size-9 border border-sand"
                      onClick={() => setQty(l.id, l.qty - 1)}
                    >
                      −
                    </button>
                    <span>{l.qty}</span>
                    <button
                      aria-label={`Increase ${l.name}`}
                      className="size-9 border border-sand"
                      onClick={() => setQty(l.id, l.qty + 1)}
                    >
                      +
                    </button>
                    <p className="w-24 text-right">{money(l.unit * l.qty)}</p>
                    <button
                      className="text-sm underline"
                      onClick={() => setQty(l.id, 0)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="h-fit bg-beige p-7 lg:sticky lg:top-32">
              <h2 className="font-display text-3xl">Order summary</h2>
              <p className="mt-5 flex justify-between">
                <span>
                  Subtotal ({count} {count === 1 ? "item" : "items"})
                </span>
                <span>{money(subtotal)}</span>
              </p>
              <p className="mt-2 text-sm opacity-70">
                Delivery and fitting are confirmed with your order.
              </p>
              <Link
                href="/checkout"
                className="solid lift mt-6 block py-4 text-center"
              >
                Proceed to checkout
              </Link>
              <Link
                href="/shop"
                className="mt-4 block text-center text-sm underline"
              >
                Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
