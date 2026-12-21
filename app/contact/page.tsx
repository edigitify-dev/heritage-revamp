import Nav from "../../components/Nav";
import Reveal from "../../components/Reveal";
import ContactForm from "../../components/ContactForm";
const steps = [["Tell us about your space","Share your rooms, windows and ideas."],["We measure and advise","We help you choose the fabric and fit."],["Made and installed","Your blinds are made to size and fitted."]];
export default function Page() {
  return (<><Nav /><main>
    <section className="wrap grid gap-12 pb-24 pt-36 md:pt-44 lg:grid-cols-2">
      <div className="enter"><h1 className="h2">Let’s talk about your windows</h1><p className="mt-5 max-w-md">Send us a few details and we will get back to you.</p>
        <img src="/images/room-1.webp" alt="" className="mt-10 aspect-[4/3] w-full rounded-t-full object-cover" /></div>
      <ContactForm />
    </section>
    <section className="wrap grid gap-5 pb-24 md:grid-cols-3">{steps.map(([t, d], i) => (
      <Reveal key={t} delay={i * 120}><div className="lift h-full border border-sand p-7"><p className="font-display text-4xl text-accent">{i + 1}</p><h2 className="mt-3 font-display text-2xl">{t}</h2><p className="mt-2 text-sm">{d}</p></div></Reveal>))}</section>
  </main></>);
}
