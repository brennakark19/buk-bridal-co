"use client";
import { useEffect, useState } from "react";

/** Dollar input that stores cents. Validates non-negative numbers. */
export function MoneyInput({ cents, onCommit, label, className = "" }: { cents: number; onCommit: (c: number) => void; label: string; className?: string }) {
  const [v, setV] = useState(cents ? String(cents / 100) : "");
  const [err, setErr] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync when the stored value changes (e.g. undo)
  useEffect(() => setV(cents ? String(cents / 100) : ""), [cents]);
  const commit = () => {
    const n = v.trim() === "" ? 0 : Number(v.replace(/[$,\s]/g, ""));
    if (!Number.isFinite(n) || n < 0) return setErr(true);
    setErr(false);
    const c = Math.round(n * 100);
    if (c !== cents) onCommit(c);
  };
  return (
    <span className={`relative inline-block ${className}`}>
      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-espresso-soft text-sm" aria-hidden>$</span>
      <input inputMode="decimal" aria-label={label} aria-invalid={err} value={v} onChange={(e) => setV(e.target.value)} onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        className={`field !pl-5 text-right tabular-nums ${err ? "!border-rose" : ""}`} />
      {err && <span className="text-rose text-xs block">Enter a positive amount</span>}
    </span>
  );
}

export function NumInput({ value, onCommit, label, min = 0, max = 100, step = 1, className = "" }: { value: number | undefined; onCommit: (n: number) => void; label: string; min?: number; max?: number; step?: number; className?: string }) {
  const [v, setV] = useState(value === undefined ? "" : String(value));
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync on external change
  useEffect(() => setV(value === undefined ? "" : String(value)), [value]);
  return (
    <input type="number" aria-label={label} min={min} max={max} step={step} value={v} onChange={(e) => setV(e.target.value)}
      onBlur={() => { const n = Number(v || 0); if (Number.isFinite(n) && n >= min && n <= max && n !== value) onCommit(n); else setV(value === undefined ? "" : String(value)); }}
      className={`field tabular-nums ${className}`} />
  );
}

export function TextInput({ value, onCommit, label, className = "", placeholder, required }: { value: string | undefined; onCommit: (s: string) => void; label: string; className?: string; placeholder?: string; required?: boolean }) {
  const [v, setV] = useState(value || "");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync on external change
  useEffect(() => setV(value || ""), [value]);
  return (
    <input aria-label={label} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)}
      onBlur={() => { const t = v.trim(); if (required && !t) return setV(value || ""); if (t !== (value || "")) onCommit(t); }}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      className={`field ${className}`} />
  );
}

export function download(filename: string, text: string, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
