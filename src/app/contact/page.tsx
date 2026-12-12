import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ContactForm } from "@/components/contact/contact-form";

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-obsidian text-slate-100">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <p className="text-sm font-medium text-indigo-300">We&apos;re here to help</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">Contact FetchFlow</h1>
        <p className="mt-3 text-slate-300">For account, privacy, billing, cancellation or technical questions, send us a message using this form.</p>
        <div className="mt-8 rounded-2xl border border-slate-800 bg-surface/60 p-5 sm:p-7">
          <ContactForm />
        </div>
        <p className="mt-5 text-xs leading-relaxed text-slate-500">Please do not include passwords, payment card numbers, one-time codes, private documents or API secrets in your message. Messages are delivered only when the service email configuration is active.</p>
      </main>
      <Footer />
    </div>
  );
}
