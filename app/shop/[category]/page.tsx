import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "../../../components/Nav";
import Configurator from "../../../components/Configurator";
import ProductMedia from "../../../components/ProductMedia";
import { details } from "../../../lib/details";
import ProductCard from "../../../components/ProductCard";
import Reveal from "../../../components/Reveal";
import { CUR, products, src } from "../../../lib/products";
export const generateStaticParams = () =>
  products.map((p) => ({ category: p.slug }));
export default async function Page({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const p = products.find((x) => x.slug === category);
  if (!p) notFound();
  const d = details(p);
  const specs = [
    ["Style", p.type],
    ["Light control", p.light],
    ["Material", d.material],
    ["Operation", d.operation],
    ["Recommended rooms", p.rooms.join(", ")],
    ["Sizing", "Made to measure"],
    ["Mounting", "Inside or outside frame"],
  ];
  const measure = [
    [
      "Choose the fit",
      "Inside the recess for a neat look, or outside it to cover more of the window.",
    ],
    [
      "Measure the width",
      "Take it at the top, middle and bottom. Note the smallest for an inside fit.",
    ],
    [
      "Measure the height",
      "Take it at the left, centre and right, in centimetres.",
    ],
    ["Send it to us", "We confirm every size before your blind is made."],
  ];
  const faqs = [
    [
      "Is the estimate the final price?",
      "No. It is a guide based on size and quantity. We confirm the price when we confirm your order.",
    ],
    [
      "Which fit should I choose?",
      "An inside fit looks built in. An outside fit helps reduce light gaps at the edges.",
    ],
    [
      "Can it be motorised?",
      "Choose Motorised above and we will confirm what is possible for your window.",
    ],
    ["How do I look after it?", d.care],
  ];
  const related = products
    .filter((x) => x.slug !== p.slug)
    .sort((a, b) => Number(b.type === p.type) - Number(a.type === p.type))
    .slice(0, 4);
  return (
    <>
      <Nav />
      <main className="wrap pb-28 pt-32 md:pt-40">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm">
          <Link href="/" className="line">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/shop" className="line">
            Collections
          </Link>{" "}
          / {p.name}
        </nav>
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <ProductMedia
            key={p.slug}
            main={src(p.image)}
            name={`${p.name} blinds`}
          />
          <div className="enter">
            <h1 className="h2">{p.name} blinds</h1>
            <p className="mt-3 font-display text-3xl">
              From {CUR}
              {p.price}
            </p>
            <p className="mt-4">
              {p.text} {d.intro}
            </p>
            <p className="mt-3 text-sm opacity-70">Well suited to {d.best}.</p>
            <Configurator
              key={p.slug}
              slug={p.slug}
              name={p.name}
              price={p.price}
            />
          </div>
        </div>
        <h2 className="h2 mb-8 mt-24">Why choose it</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {d.features.map(([t, x], i) => (
            <Reveal key={t} delay={i * 100}>
              <div className="lift h-full border border-sand p-6">
                <h3 className="font-display text-2xl">{t}</h3>
                <p className="mt-2 text-sm">{x}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-24 grid gap-14 lg:grid-cols-2">
          <Reveal>
            <h2 className="h2 mb-6">Specifications</h2>
            <dl>
              {specs.map(([k, v]) => (
                <div
                  key={k}
                  className="grid grid-cols-2 gap-4 border-t border-sand py-4 text-sm"
                >
                  <dt className="opacity-70">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="h2 mb-6">How to measure</h2>
            <ol>
              {measure.map(([t, x], i) => (
                <li key={t} className="flex gap-5 border-t border-sand py-4">
                  <span className="font-display text-3xl text-accent">
                    {i + 1}
                  </span>
                  <div>
                    <h3>{t}</h3>
                    <p className="text-sm opacity-80">{x}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
        <Reveal className="mt-24">
          <h2 className="h2 mb-6">Common questions</h2>
          {faqs.map(([q, a]) => (
            <details key={q} className="group border-t border-sand py-5">
              <summary className="flex cursor-pointer list-none justify-between gap-4">
                {q}
                <span className="transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="pt-3 text-sm">{a}</p>
            </details>
          ))}
        </Reveal>
        <h2 className="h2 mb-8 mt-24">You may also like</h2>
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {related.map((r, i) => (
            <Reveal key={r.slug} delay={i * 80}>
              <ProductCard p={r} />
            </Reveal>
          ))}
        </div>
      </main>
    </>
  );
}
