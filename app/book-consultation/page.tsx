import Nav from "../../components/Nav";
import ContactForm from "../../components/ContactForm";
export default function Page() {
  return (
    <>
      <Nav />
      <main className="wrap mx-auto max-w-3xl pb-28 pt-36 md:pt-44">
        <h1 className="h2 mb-10">Book a consultation</h1>
        <ContactForm />
      </main>
    </>
  );
}
