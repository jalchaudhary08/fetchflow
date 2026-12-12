import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-obsidian">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-xs font-extrabold text-white">F</span>
          <div><p className="font-display text-sm font-semibold text-white">FetchFlow</p><p className="text-xs text-slate-400">Client Document Collection & Automated Follow-ups</p></div>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-3 text-xs text-slate-400">
          <Link href="/#overview" className="hover:text-slate-200">How It Works</Link>
          <Link href="/contact" className="hover:text-slate-200">Contact</Link>
          <Link href="/privacy" className="hover:text-slate-200">Privacy</Link>
          <Link href="/terms" className="hover:text-slate-200">Terms</Link>
          <Link href="/refunds" className="hover:text-slate-200">Refunds & Cancellation</Link>
        </nav>
      </div>
    </footer>
  );
}
