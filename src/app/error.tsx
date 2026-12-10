"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-4 text-center text-slate-100">
      <h1 className="font-display text-2xl font-bold text-white">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        An unexpected error occurred while loading this page. Please try again.
      </p>
      <Button onClick={reset} variant="primary" size="md" className="mt-6">
        Try Again
      </Button>
    </div>
  );
}
