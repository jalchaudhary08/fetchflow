"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

type Mode = "login" | "signup" | "forgot" | "reset";

const copy = {
  login: { title: "Welcome back", description: "Sign in to manage your document requests.", action: "Sign in" },
  signup: { title: "Create your workspace", description: "Start collecting client documents in one secure place.", action: "Create account" },
  forgot: { title: "Reset your password", description: "We’ll email you a secure link to choose a new password.", action: "Send reset link" },
  reset: { title: "Choose a new password", description: "Use a strong password you haven’t used elsewhere.", action: "Update password" },
};

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      const supabase = createBrowserSupabaseClient();
      if (!supabase) throw new Error("Authentication is not configured yet. Please try again later.");

      if (mode === "login") {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        const next = searchParams.get("next") || "/dashboard";
        router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
        router.refresh();
      } else if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
          },
        });
        if (authError) throw authError;
        if (data.session) {
          router.replace("/dashboard");
          router.refresh();
        } else {
          setMessage("Account request received. Check your inbox to confirm your email before signing in.");
        }
      } else if (mode === "forgot") {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });
        if (authError) throw authError;
        setMessage("If an account exists for that email, a password reset link is on its way.");
      } else {
        if (password.length < 10) throw new Error("Use a password with at least 10 characters.");
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        setMessage("Password updated. You can now continue to your dashboard.");
        window.setTimeout(() => router.replace("/dashboard"), 900);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const details = copy[mode];

  return (
    <main className="flex min-h-screen items-center justify-center bg-obsidian px-4 py-12 text-slate-100">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-surface/80 p-6 shadow-2xl shadow-black/20 sm:p-8">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 font-display text-lg font-bold text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600">F</span>
          FetchFlow
        </Link>
        <h1 className="font-display text-2xl font-bold text-white">{details.title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">{details.description}</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {mode === "signup" && (
            <label className="block text-sm font-medium text-slate-200">
              Your name
              <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20" placeholder="Full name" />
            </label>
          )}
          {mode !== "reset" && (
            <label className="block text-sm font-medium text-slate-200">
              Email address
              <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20" placeholder="you@company.com" />
            </label>
          )}
          {(mode === "login" || mode === "signup" || mode === "reset") && (
            <label className="block text-sm font-medium text-slate-200">
              {mode === "reset" ? "New password" : "Password"}
              <input required type="password" minLength={mode === "reset" ? 10 : 8} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20" placeholder={mode === "reset" ? "At least 10 characters" : "At least 8 characters"} />
            </label>
          )}
          {error && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
          {message && <p role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">{message}</p>}
          <button disabled={busy} className="flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? "Please wait…" : details.action}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-400">
          {mode === "login" && <><Link className="hover:text-white" href="/forgot-password">Forgot password?</Link><span>New here? <Link className="font-semibold text-indigo-300 hover:text-indigo-200" href="/signup">Create account</Link></span></>}
          {mode === "signup" && <span>Already have an account? <Link className="font-semibold text-indigo-300 hover:text-indigo-200" href="/login">Sign in</Link></span>}
          {(mode === "forgot" || mode === "reset") && <Link className="font-semibold text-indigo-300 hover:text-indigo-200" href="/login">Back to sign in</Link>}
        </div>
      </section>
    </main>
  );
}
