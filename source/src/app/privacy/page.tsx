import { Logo } from "@/components/Logo";
import Link from "next/link";

export const metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <main id="main" className="max-w-2xl mx-auto px-6 py-16">
      <Logo />
      <h1 className="display text-5xl mt-10">How we treat your information</h1>
      <p className="mt-2 text-xs text-espresso-soft">Draft summary — the full privacy policy must be reviewed by a lawyer before launch.</p>
      <div className="mt-8 space-y-5 leading-relaxed">
        <p><strong>Private by default.</strong> Budgets, guest addresses, contracts and photos are visible only to you and the collaborators you invite, limited by their role.</p>
        <p><strong>No selling to vendors.</strong> We don't sell or share your details with vendors or advertisers.</p>
        <p><strong>Our staff.</strong> BUK administrators can see account and billing details. They cannot see your planning data unless you grant time-limited support access, and that access is logged.</p>
        <p><strong>AI features.</strong> When AI features arrive, nothing private is sent to an AI service unless you turn that feature on and agree to it.</p>
        <p><strong>Your data is yours.</strong> You can export everything at any time, and you can delete your account.</p>
      </div>
      <Link href="/" className="btn btn-ghost mt-10">Back</Link>
    </main>
  );
}
