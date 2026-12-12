import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return <Suspense fallback={<main className="min-h-screen bg-obsidian" />}><AuthForm mode="login" /></Suspense>;
}
