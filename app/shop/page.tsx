import Nav from "../../components/Nav";
import Shop from "../../components/Shop";
export default function Page() {
  return (<><Nav /><main className="wrap pb-28 pt-36 md:pt-44">
    <h1 className="h2">Our collections</h1>
    <p className="mb-12 mt-4 max-w-md">Made-to-measure blinds for every room. Filter by style, light and budget.</p>
    <Shop />
  </main></>);
}
