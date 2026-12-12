"use client";

import { useRef, useState, type FormEvent } from "react";

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setStatus("sending");
    setMessage("");
    const form = new FormData(formElement);
    const payload = {
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      company: String(form.get("company") || ""),
      message: String(form.get("message") || ""),
    };
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Message could not be sent.");
      setStatus("sent");
      setMessage("Thanks — your message has been sent.");
      formRef.current?.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    }
  }

  return (
    <form ref={formRef} onSubmit={submit} className="space-y-4">
      <div><label htmlFor="contact-name" className="mb-1 block text-sm font-medium text-slate-200">Name</label><input id="contact-name" name="name" required minLength={2} maxLength={100} autoComplete="name" className="w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" /></div>
      <div><label htmlFor="contact-email" className="mb-1 block text-sm font-medium text-slate-200">Email</label><input id="contact-email" name="email" type="email" required maxLength={180} autoComplete="email" className="w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" /></div>
      <div><label htmlFor="contact-company" className="mb-1 block text-sm font-medium text-slate-200">Company (optional)</label><input id="contact-company" name="company" maxLength={120} autoComplete="organization" className="w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" /></div>
      <div><label htmlFor="contact-message" className="mb-1 block text-sm font-medium text-slate-200">How can we help?</label><textarea id="contact-message" name="message" required minLength={10} maxLength={2000} rows={5} className="w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" /></div>
      <button type="submit" disabled={status === "sending"} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60">{status === "sending" ? "Sending…" : "Send message"}</button>
      {message && <p role="status" aria-live="polite" className={status === "error" ? "text-sm text-rose-300" : "text-sm text-emerald-300"}>{message}</p>}
    </form>
  );
}
