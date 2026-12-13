import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Check, CheckCircle2, Clock3,
  FileCheck2, FileText, LockKeyhole, Mail, MoreHorizontal, ShieldCheck,
  Sparkles, UploadCloud, Users2, Zap,
} from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ButtonLink } from "@/components/ui/button";

const steps = [
  { number: "01", icon: FileText, title: "Build your checklist", description: "Choose exactly what you need, add instructions, and save repeatable templates for your team." },
  { number: "02", icon: UploadCloud, title: "Share one private link", description: "Your client opens a simple upload portal. No account creation or password to remember." },
  { number: "03", icon: BadgeCheck, title: "Review everything in one place", description: "Approve files or request a correction with a clear reason. Everyone can see what is still outstanding." },
];

const benefits = [
  { icon: Clock3, title: "Fewer follow-ups", text: "Automated email reminders help keep requests moving without constant manual chasing." },
  { icon: ShieldCheck, title: "Private by design", text: "Workspace-scoped access and expiring portal links help protect sensitive client files." },
  { icon: Users2, title: "A smoother client experience", text: "A clear checklist replaces confusing email threads and scattered attachments." },
];

const checklist = [
  { name: "Company registration certificate", state: "Approved", tone: "emerald" },
  { name: "Proof of business address", state: "In review", tone: "amber" },
  { name: "Director identity document", state: "Waiting for upload", tone: "slate" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-hidden bg-obsidian text-slate-100">
      <Navbar />
      <main>
        <section className="relative isolate">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute -top-40 left-1/2 h-[34rem] w-[54rem] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[110px]" />
            <div className="absolute right-[-12rem] top-56 h-80 w-80 rounded-full bg-indigo-500/10 blur-[100px]" />
            <div className="absolute inset-0 bg-[radial-gradient(#94a3b8_0.7px,transparent_0.7px)] [background-size:26px_26px] opacity-[0.08]" />
          </div>
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-16 sm:px-6 sm:pb-28 sm:pt-24 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10 lg:px-8 lg:pt-28">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.08] px-3.5 py-2 text-xs font-semibold tracking-wide text-violet-200">
                <Sparkles className="h-3.5 w-3.5" /> CLIENT DOCUMENT WORKFLOW, SIMPLIFIED
              </div>
              <h1 className="mt-7 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.65rem]">
                Collect client documents.
                <span className="mt-1 block bg-gradient-to-r from-violet-300 via-indigo-300 to-sky-300 bg-clip-text text-transparent">Without the endless chasing.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
                One secure link for every client. A clear checklist for every document. One calm workspace to review submissions and keep work moving.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/signup" size="lg" className="min-h-12 px-6"><span>Start your workspace</span><ArrowRight className="h-4 w-4" /></ButtonLink>
                <ButtonLink href="/how-it-works" variant="secondary" size="lg" className="min-h-12 px-6">See how it works</ButtonLink>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-400">
                <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> No client account required</span>
                <span className="inline-flex items-center gap-2"><LockKeyhole className="h-4 w-4 text-emerald-400" /> Private upload links</span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-2xl">
              <div aria-hidden="true" className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-violet-500/20 via-indigo-500/10 to-sky-500/10 blur-2xl" />
              <div className="relative rounded-[1.6rem] border border-white/10 bg-[#111827]/95 p-3 shadow-2xl shadow-black/50 sm:p-5">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-2 pb-4">
                  <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300"><FileCheck2 className="h-4 w-4" /></div><div><p className="text-sm font-semibold text-white">Client requests</p><p className="text-[11px] text-slate-500">Workspace overview</p></div></div>
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">LIVE WORKFLOW PREVIEW</span>
                </div>
                <div className="grid grid-cols-3 gap-2 py-4 sm:gap-3">
                  {[["12","Open requests"],["08","In review"],["24","Approved files"]].map(([value,label])=><div key={label} className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 sm:p-4"><p className="font-display text-xl font-bold text-white sm:text-2xl">{value}</p><p className="mt-1 text-[10px] leading-4 text-slate-500 sm:text-xs">{label}</p></div>)}
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#0B1020] p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-300">Current request</p><h3 className="mt-1.5 text-sm font-semibold text-white sm:text-base">Acme Studio — Onboarding</h3><p className="mt-1 text-xs text-slate-500">client@acmestudio.com</p></div><button type="button" aria-label="More request options" className="rounded-lg p-2 text-slate-500"><MoreHorizontal className="h-5 w-5" /></button></div>
                  <div className="mt-5 flex items-center justify-between text-xs"><span className="text-slate-400">Checklist progress</span><span className="font-semibold text-white">2 of 3 files</span></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-2/3 rounded-full bg-gradient-to-r from-violet-500 to-indigo-400" /></div>
                  <div className="mt-4 space-y-2">
                    {checklist.map((item)=><div key={item.name} className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-white/[0.025] px-3 py-3"><div className="flex min-w-0 items-center gap-2.5"><FileText className="h-4 w-4 shrink-0 text-slate-500" /><span className="truncate text-xs text-slate-300">{item.name}</span></div><span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold ${item.tone==="emerald"?"bg-emerald-400/10 text-emerald-300":item.tone==="amber"?"bg-amber-400/10 text-amber-300":"bg-white/[0.06] text-slate-400"}`}>{item.state}</span></div>)}
                  </div>
                  <div className="mt-4 flex items-center justify-between rounded-lg border border-violet-400/15 bg-violet-400/[0.06] px-3 py-3"><div className="flex items-center gap-2 text-xs text-violet-200"><Mail className="h-4 w-4" /> Reminder scheduled</div><span className="text-[10px] text-slate-400">Tomorrow</span></div>
                </div>
                <div className="flex items-center justify-between px-2 pt-4 text-[10px] text-slate-500"><span>Designed for focused client operations</span><span className="inline-flex items-center gap-1 text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Secure workflow</span></div>
              </div>
              <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#151D30] px-4 py-3 shadow-xl sm:flex"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300"><BadgeCheck className="h-5 w-5" /></div><div><p className="text-xs font-semibold text-white">File approved</p><p className="mt-0.5 text-[10px] text-slate-500">Review status updated</p></div></div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/[0.07] bg-white/[0.025]">
          <div className="mx-auto grid max-w-7xl gap-5 px-4 py-7 sm:grid-cols-3 sm:px-6 lg:px-8">
            {benefits.map(({icon:Icon,title,text})=><div key={title} className="flex gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-400/[0.07] text-violet-300"><Icon className="h-5 w-5" /></div><div><h2 className="text-sm font-semibold text-white">{title}</h2><p className="mt-1 text-xs leading-5 text-slate-400">{text}</p></div></div>)}
          </div>
        </section>

        <section id="overview" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">A simpler process</p><h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">From first request to final approval.</h2><p className="mt-4 text-sm leading-7 text-slate-400 sm:text-base">A repeatable process your team and your clients can understand at a glance.</p></div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map(({number,icon:Icon,title,description})=><article key={number} className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:bg-white/[0.04]"><div className="flex items-center justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300"><Icon className="h-5 w-5" /></div><span className="font-display text-sm font-bold tracking-widest text-slate-600">{number}</span></div><h3 className="mt-6 font-display text-lg font-semibold text-white">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-400">{description}</p></article>)}
          </div>
        </section>

        <section id="who-its-for" className="border-y border-white/[0.07] bg-gradient-to-br from-[#111827] to-[#0B1020]">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
            <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">Made for recurring work</p><h2 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">Built for teams that collect the same documents, again and again.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">Whether you onboard a new client, prepare a compliance file or collect project assets, FetchFlow keeps the checklist, uploads and review in one place.</p><Link href="/features" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-violet-200">Explore all features <ArrowUpRight className="h-4 w-4" /></Link></div>
            <div className="grid gap-3 sm:grid-cols-2">{["Digital & creative agencies","Chartered accountants","Tax & compliance teams","Legal practices","Consultants & advisors","Client onboarding teams"].map((name)=><div key={name} className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-4 text-sm font-medium text-slate-200"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />{name}</div>)}</div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-violet-300/20 bg-gradient-to-br from-violet-600/20 via-indigo-600/15 to-sky-500/10 px-6 py-12 text-center sm:px-12 sm:py-16">
            <div aria-hidden="true" className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
            <Zap className="relative mx-auto h-7 w-7 text-violet-200" />
            <h2 className="relative mx-auto mt-5 max-w-2xl font-display text-3xl font-bold text-white sm:text-4xl">Make document collection the easy part.</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300">Create your workspace and give every client a clear, secure way to send what you need.</p>
            <div className="relative mt-7 flex flex-col justify-center gap-3 sm:flex-row"><ButtonLink href="/signup" size="lg" className="min-h-12">Create your workspace <ArrowRight className="h-4 w-4" /></ButtonLink><ButtonLink href="/pricing" variant="secondary" size="lg" className="min-h-12">View plans</ButtonLink></div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
