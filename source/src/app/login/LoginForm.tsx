"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

// Passwordless email link — nothing to remember, nothing to leak.
export function LoginForm({ url, anonKey, siteUrl }: { url: string; anonKey: string; siteUrl: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");
  return (
    <form className="mt-8 space-y-4" onSubmit={async (e) => {
      e.preventDefault();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setErr("Please enter a valid email."); setState("error"); return; }
      setState("sending");
      const supabase = createBrowserClient(url, anonKey);
      const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${siteUrl}/auth/callback` } });
      if (error) { setErr(error.status === 429 ? "Too many attempts — please wait a minute and try again." : "We couldn't send the link. Please try again."); setState("error"); }
      else setState("sent");
    }}>
      <label className="block text-sm">Email<input type="email" autoComplete="email" className="field mt-1" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <button className="btn btn-dark w-full" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Email me a sign-in link"}</button>
      {state === "sent" && <p role="status" className="text-sm">Check your inbox for a link to open your BUK.</p>}
      {state === "error" && <p role="alert" className="text-sm text-rose">{err}</p>}
    </form>
  );
}
