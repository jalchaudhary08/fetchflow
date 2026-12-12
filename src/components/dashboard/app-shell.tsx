"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FileText, Settings, CreditCard, LogOut, Plus, Layers } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/requests", label: "Requests", icon: FileText },
  { href: "/templates", label: "Templates", icon: Layers },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/billing", label: "Billing", icon: CreditCard },
];

export function AppShell({ children, workspaceName, email }: { children: React.ReactNode; workspaceName: string; email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    try { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/login"); router.refresh(); }
    finally { setBusy(false); }
  }
  return (
    <div className="min-h-screen bg-obsidian text-slate-100 md:flex">
      <aside className="border-b border-slate-800 bg-surface/80 p-4 md:min-h-screen md:w-64 md:border-b-0 md:border-r md:p-5">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold text-white"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600">F</span>FetchFlow</Link>
        <div className="mt-7 rounded-xl border border-slate-800 bg-obsidian/70 p-3"><p className="truncate text-sm font-semibold text-white">{workspaceName}</p><p className="mt-1 truncate text-xs text-slate-500">{email}</p></div>
        <nav aria-label="Workspace navigation" className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-1">
          {links.map(({href,label,icon:Icon}) => <Link key={href} href={href} aria-current={pathname===href?"page":undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${pathname===href?"bg-indigo-500/15 text-indigo-200":"text-slate-400 hover:bg-slate-800 hover:text-white"}`}><Icon className="h-4 w-4" aria-hidden="true"/>{label}</Link>)}
        </nav>
        <Link href="/requests/new" className="mt-6 hidden w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 md:flex"><Plus className="h-4 w-4"/>New request</Link>
        <button onClick={signOut} disabled={busy} className="mt-6 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-50"><LogOut className="h-4 w-4"/>{busy?"Signing out…":"Sign out"}</button>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}
