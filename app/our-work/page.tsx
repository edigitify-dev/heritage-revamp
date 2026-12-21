import Nav from "../../components/Nav";
import Gallery from "../../components/Gallery";
export default function Page() {
  return (
    <>
      <Nav />
      <main className="wrap pb-28 pt-36 md:pt-44">
        <h1 className="h2 overflow-hidden">
          {"Our work".split(" ").map((w, i) => (
            <span
              key={w}
              className="rise-word mr-[.25em] inline-block"
              style={{ animationDelay: `${i * 140}ms` }}
            >
              {w}
            </span>
          ))}
        </h1>
        <p className="mb-10 mt-4 max-w-md">
          A look at how considered shading changes a room.
        </p>
        <Gallery />
      </main>
    </>
  );
}
