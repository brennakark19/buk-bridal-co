"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/Logo";
import { buildPlan, validate, type Answers } from "@/lib/onboarding";
import { STORAGE_KEY } from "@/lib/store";
import { PACKAGES } from "@/config/brand";

const PRIORITIES = ["Venue", "Catering", "Photography", "Music", "Florals", "Attire", "Bar"];

export default function StartPage() {
  return <Suspense><Start /></Suspense>;
}

function Start() {
  const router = useRouter();
  const params = useSearchParams();
  const pkg = PACKAGES.find((p) => p.slug === params.get("package"));
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({ partner1: "", partner2: "", guests: 150, budget: 40000, priorities: [], collection: "old-money" });
  const [errors, setErrors] = useState<string[]>([]);
  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA({ ...a, [k]: v });

  const next = () => {
    const e = step === 0 ? validate({ partner1: a.partner1, partner2: a.partner2 }) : validate(a);
    setErrors(e);
    if (!e.length) setStep(step + 1);
  };
  const finish = () => {
    const e = validate(a);
    setErrors(e);
    if (e.length) return;
    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (existing && JSON.parse(existing).demo === false && !confirm("You already have a BUK in this browser. Replace it?")) return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPlan(a)));
      router.push("/demo/website");
    } catch {
      setErrors(["Your browser blocked saving. Check that cookies and site data are allowed."]);
    }
  };

  return (
    <main id="main" className="min-h-screen">
      <div className="stripes h-3" aria-hidden />
      <div className="max-w-xl mx-auto px-6 py-12">
        <Logo />
        <p className="ribbon mt-10">{pkg ? pkg.name : "Start your BUK"}</p>
        <h1 className="display text-5xl mt-4">Let's begin your BUK</h1>
        <p className="text-espresso-soft mt-3 text-sm">Three short steps. We'll build a checklist timed to your date and a starting budget you can change anytime. For now your BUK is saved in this browser; accounts and checkout open once pricing is approved.</p>
        <ol className="flex gap-2 mt-8" aria-label="Progress">{[0, 1, 2].map((i) => <li key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-blue-deep" : "bg-line"}`} aria-current={i === step ? "step" : undefined}><span className="sr-only">Step {i + 1}</span></li>)}</ol>

        {errors.length > 0 && <div role="alert" className="mt-6 text-sm text-rose">{errors.map((e) => <p key={e}>{e}</p>)}</div>}

        <form className="mt-8 space-y-5" onSubmit={(e) => { e.preventDefault(); if (step < 2) next(); else finish(); }}>
          {step === 0 && <>
            <label className="block text-sm">Your first name<input className="field mt-1" value={a.partner1} onChange={(e) => set("partner1", e.target.value)} autoComplete="given-name" required /></label>
            <label className="block text-sm">Your partner's first name<input className="field mt-1" value={a.partner2} onChange={(e) => set("partner2", e.target.value)} required /></label>
            <label className="block text-sm">Your married last name <span className="text-espresso-soft">(optional — for “The ___s”)</span><input className="field mt-1" value={a.lastName || ""} onChange={(e) => set("lastName", e.target.value)} /></label>
            <label className="block text-sm">Wedding date <span className="text-espresso-soft">(leave blank if undecided)</span><input type="date" className="field mt-1" value={a.date || ""} onChange={(e) => set("date", e.target.value || undefined)} /></label>
          </>}
          {step === 1 && <>
            <label className="block text-sm">Venue <span className="text-espresso-soft">(optional)</span><input className="field mt-1" value={a.venue || ""} onChange={(e) => set("venue", e.target.value)} /></label>
            <label className="block text-sm">City<input className="field mt-1" value={a.city || ""} onChange={(e) => set("city", e.target.value)} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm">About how many guests?<input type="number" min={0} max={5000} className="field mt-1" value={a.guests} onChange={(e) => set("guests", Number(e.target.value))} /></label>
              <label className="block text-sm">Venue capacity <span className="text-espresso-soft">(if known)</span><input type="number" min={0} className="field mt-1" value={a.capacity || ""} onChange={(e) => set("capacity", Number(e.target.value) || undefined)} /></label>
            </div>
            <label className="block text-sm">Total budget ($)<input type="number" min={0} step={500} className="field mt-1" value={a.budget} onChange={(e) => set("budget", Number(e.target.value))} /></label>
          </>}
          {step === 2 && <fieldset>
            <legend className="text-sm mb-3">What matters most to you? We'll give these a little more of the starting budget.</legend>
            <div className="flex flex-wrap gap-2">{PRIORITIES.map((p) => {
              const on = a.priorities.includes(p);
              return <button type="button" key={p} aria-pressed={on} onClick={() => set("priorities", on ? a.priorities.filter((x) => x !== p) : [...a.priorities, p])} className={`btn !py-2 !px-3 ${on ? "btn-dark" : "btn-ghost"}`}>{p}</button>;
            })}</div>
          </fieldset>}
          <div className="flex justify-between pt-4">
            {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>Back</button> : <span />}
            <button className="btn btn-dark">{step < 2 ? "Continue" : "Create my BUK"}</button>
          </div>
        </form>
      </div>
    </main>
  );
}
