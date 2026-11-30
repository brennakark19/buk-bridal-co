import { Logo } from "@/components/Logo";
import { supabaseConfigured, env } from "@/lib/env";
import { LoginForm } from "./LoginForm";
import Link from "next/link";

export const metadata = { title: "Sign in" };

export default function Login() {
  const ready = supabaseConfigured();
  return (
    <main id="main" className="min-h-screen">
      <div className="stripes h-3" aria-hidden />
      <div className="max-w-md mx-auto px-6 py-16">
        <Logo />
        <h1 className="display text-5xl mt-10">Open your BUK</h1>
        {ready ? (
          <LoginForm url={env.supabaseUrl} anonKey={env.supabaseAnonKey} siteUrl={env.siteUrl} />
        ) : (
          <div className="sheet p-6 mt-8 text-sm leading-relaxed" role="status">
            <p><strong>Accounts aren't switched on yet.</strong> Sign-in will work once the database is connected (see the README setup steps).</p>
            <p className="mt-3">In the meantime you can <Link href="/start" className="underline">start a BUK in this browser</Link> or <Link href="/demo" className="underline">explore the demo</Link>.</p>
          </div>
        )}
      </div>
    </main>
  );
}
