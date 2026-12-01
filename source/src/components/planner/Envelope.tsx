"use client";
// The envelope opening, shown once per visit before the planner (like the Allman site).
import { useEffect, useState } from "react";
import type { WeddingData } from "@/lib/model";
import { fmtDate } from "@/lib/derive";

const KEY = "buk-envelope-opened";

export function Envelope({ data }: { data: WeddingData }) {
  const [state, setState] = useState<"hidden" | "closed" | "open" | "gone">("hidden");

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(KEY) === "1"; } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- decide on mount whether to show
    if (!seen) setState("closed");
  }, []);

  if (state === "hidden") return null;

  const open = () => {
    if (state !== "closed") return;
    setState("open");
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    setTimeout(() => setState("gone"), 1900);
    setTimeout(() => setState("hidden"), 2900);
  };
  const initial = (data.couple.monogram || `${data.couple.partner1[0] || ""}&${data.couple.partner2[0] || ""}`).slice(0, 5);
  const date = data.date ? fmtDate(data.date, { month: "long", day: "numeric", year: "numeric" }) : "Our wedding";

  return (
    <div
      role="button" tabIndex={0} aria-label="Open your BUK"
      onClick={open} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }}
      className={`env-intro ${state === "open" || state === "gone" ? "open" : ""} ${state === "gone" ? "gone" : ""}`}>
      <p className="eyebrow !text-espresso-soft">You have mail from</p>
      <p className="script env-names">{data.couple.partner1} &amp; {data.couple.partner2}</p>
      <div className="env">
        <div className="back" />
        <div className="letter">
          <span className="eyebrow !text-[.55rem]">{data.demo ? "A fictional demo" : "Your BUK"}</span>
          <span className="script text-3xl md:text-4xl mt-1">{date}</span>
        </div>
        <div className="front" />
        <div className="flap" />
        <div className="seal env-seal">{initial}</div>
      </div>
      <p className="eyebrow mt-9">Tap to open</p>
    </div>
  );
}
