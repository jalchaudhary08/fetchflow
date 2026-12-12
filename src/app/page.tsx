import { ArrowRight, CheckCircle2, FileCheck2, Send, ShieldCheck } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ButtonLink } from "@/components/ui/button";

const pillars = [
  {
    icon: Send,
    title: "1. Send One Secure Link",
    description:
      "Create a clear document checklist and share a single link. Clients upload files without creating an account or remembering passwords.",
  },
  {
    icon: FileCheck2,
    title: "2. Review & Approve Fast",
    description:
      "Track every submission in one place, inspect uploaded files, and approve or request a re-upload with a clear reason.",
  },
  {
    icon: ShieldCheck,
    title: "3. Automate Follow-ups",
    description:
      "Stop manually chasing clients on email and WhatsApp. Polite automated reminders run until every required document is approved.",
  },
];

const audiences = [
  "Digital & Creative Agencies",
  "Chartered Accountants (CAs)",
  "Tax & Compliance Consultants",
  "Legal Practices",
  "Loan & Client Onboarding Teams",
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-obsidian text-slate-100">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              Built for Agencies, CAs & Onboarding Teams
            </p>
            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Stop Chasing Clients for Documents.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-300">
              Stop chasing clients on email and WhatsApp. Send one secure link,
              collect documents without client login, review files, and automate
              follow-ups until everything is approved.
            </p>
            <div id="get-started" className="mt-8 flex flex-wrap items-center gap-4">
              <ButtonLink href="#overview" variant="primary" size="lg">
                <span>See How FetchFlow Works</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="#who-its-for" variant="secondary" size="lg">
                Who It&apos;s For
              </ButtonLink>
            </div>
          </div>
        </section>

        <section
          id="overview"
          className="border-t border-slate-800/80 bg-surface/50 py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              One Portal Instead of Endless Threads
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
              Replace scattered attachments, blurry phone photos, and manual
              check-ins with a structured collection workflow.
            </p>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {pillars.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="rounded-xl border border-slate-800 bg-obsidian/80 p-6"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600/20 text-indigo-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="who-its-for" className="border-t border-slate-800/80 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Designed for High-Trust Client Workflows
            </h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {audiences.map((audience) => (
                <li
                  key={audience}
                  className="flex items-center gap-3 rounded-lg border border-slate-800 bg-surface/60 px-4 py-3 text-sm font-medium text-slate-200"
                >
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{audience}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
