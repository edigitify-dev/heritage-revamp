"use client";
import { useState } from "react";
export default function ContactForm() {
  const [status, setStatus] = useState("");
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("Sending…");
    const res = await fetch("/api/enquiry", { method: "POST", body: JSON.stringify({ ...Object.fromEntries(new FormData(form)) }) }).catch(() => null);
    if (res?.ok) form.reset();
    setStatus(res?.ok ? "Message sent. We will contact you." : "Your message was not sent. Please try again.");
  }
  return (<form onSubmit={send} className="h-fit space-y-4 bg-beige p-6 md:p-10">
    <h2 className="font-display text-3xl">Send us a message</h2>
    <input className="field" name="name" placeholder="Name" aria-label="Name" required />
    <input className="field" name="phone" type="tel" placeholder="Phone" aria-label="Phone" required />
    <input className="field" name="city" placeholder="City" aria-label="City" required />
    <textarea className="field" name="notes" rows={5} placeholder="How can we help?" aria-label="Message" />
    <button className="solid lift w-full py-4">Send message</button><p role="status">{status}</p>
  </form>);
}
