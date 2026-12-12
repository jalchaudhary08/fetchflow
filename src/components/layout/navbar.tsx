import Link from "next/link";
import { Menu } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

const navLinks = [
  { href: "#overview", label: "How It Works" },
  { href: "#who-its-for", label: "Who It's For" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-obsidian/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-extrabold text-white">
            F
          </span>
          <span>FetchFlow</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ButtonLink href="#get-started" variant="primary" size="sm">
            Start Free
          </ButtonLink>
        </div>

        <details className="relative md:hidden">
          <summary
            aria-label="Toggle navigation menu"
            className="inline-flex cursor-pointer list-none items-center justify-center rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-200 hover:bg-slate-800"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </summary>
          <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-800 bg-surface p-3 shadow-xl">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <ButtonLink href="#get-started" variant="primary" size="sm" className="mt-1 w-full">
                Start Free
              </ButtonLink>
            </nav>
          </div>
        </details>
      </div>
    </header>
  );
}
