import Link from "next/link";
import { ArrowRight, Menu, Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

const navLinks = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-obsidian/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 font-display text-lg font-bold tracking-tight text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-base font-extrabold text-white shadow-lg shadow-indigo-950/50">F</span>
          <span>FetchFlow<span className="ml-1 text-indigo-300">.</span></span>
        </Link>
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
          {navLinks.map((item) => <Link key={item.href} href={item.href} className="text-sm font-medium text-slate-300 transition hover:text-white">{item.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/login" className="px-3 py-2 text-sm font-semibold text-slate-300 transition hover:text-white">Log in</Link>
          <ButtonLink href="/signup" size="sm"><span>Get started</span><ArrowRight className="h-4 w-4" /></ButtonLink>
        </div>
        <details className="group relative lg:hidden">
          <summary aria-label="Open navigation menu" className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-100 transition hover:bg-white/10">
            <Menu className="h-5 w-5" />
          </summary>
          <div className="absolute right-0 top-14 z-50 w-[min(19rem,calc(100vw-2rem))] rounded-2xl border border-white/10 bg-[#111827] p-3 shadow-2xl shadow-black/50">
            <div className="flex items-center gap-2 border-b border-white/10 px-3 pb-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500"><Sparkles className="h-3.5 w-3.5 text-violet-300" /> Explore FetchFlow</div>
            <nav aria-label="Mobile navigation" className="mt-2 flex flex-col gap-1">
              {navLinks.map((item) => <Link key={item.href} href={item.href} className="rounded-xl px-3 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/[0.06] hover:text-white">{item.label}</Link>)}
              <Link href="/login" className="rounded-xl px-3 py-3 text-sm font-medium text-slate-200 hover:bg-white/[0.06]">Log in</Link>
              <ButtonLink href="/signup" className="mt-1 w-full">Create your workspace <ArrowRight className="h-4 w-4" /></ButtonLink>
            </nav>
          </div>
        </details>
      </div>
    </header>
  );
}
