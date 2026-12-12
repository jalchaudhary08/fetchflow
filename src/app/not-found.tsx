import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-4 text-center text-slate-100">
      <p className="font-mono text-sm font-semibold text-indigo-400">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-white">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        The page you requested does not exist or may have moved.
      </p>
      <ButtonLink href="/" variant="primary" size="md" className="mt-6">
        Back to Home
      </ButtonLink>
    </div>
  );
}
