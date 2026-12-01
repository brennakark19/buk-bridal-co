"use client";
// Full-screen envelope opening, shown once per visit (like the Allman wedding site).
// Used by the storefront, the planner and the example guest website.
import { useEffect, useState } from "react";
import { WaxSeal } from "./WaxSeal";

export interface EnvelopeTheme {
  bg?: string; // page behind the envelope
  ink?: string; // text colour
  paper?: string; // envelope body
  flap?: string;
  letter?: string;
  seal?: string;
  sealInk?: string;
}

export function EnvelopeIntro({
  storageKey, from, names, letterTop, letterMain, sealText = "B", theme = {}, label = "Open",
}: {
  storageKey: string; from: string; names: string; letterTop?: string; letterMain: string; sealText?: string; theme?: EnvelopeTheme; label?: string;
}) {
  const [state, setState] = useState<"hidden" | "closed" | "open" | "gone">("hidden");

  useEffect(() => {
    let seen = false;
    try {
      // Previews embedded in the storefront skip the envelope.
      seen = sessionStorage.getItem(storageKey) === "1" || new URLSearchParams(location.search).has("embed");
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- decide on mount whether to show
    if (!seen) setState("closed");
  }, [storageKey]);

  useEffect(() => {
    if (state === "closed") document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [state]);

  if (state === "hidden") return null;

  const open = () => {
    if (state !== "closed") return;
    setState("open");
    try { sessionStorage.setItem(storageKey, "1"); } catch {}
    setTimeout(() => setState("gone"), 1900);
    setTimeout(() => setState("hidden"), 2900);
  };

  const vars = {
    "--env-bg": theme.bg, "--env-ink": theme.ink, "--env-paper": theme.paper, "--env-flap": theme.flap, "--env-letter": theme.letter,
  } as React.CSSProperties;

  return (
    <div role="button" tabIndex={0} aria-label={label} style={vars}
      onClick={open} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }}
      className={`env-intro ${state === "open" || state === "gone" ? "open" : ""} ${state === "gone" ? "gone" : ""}`}>
      <p className="env-caps">{from}</p>
      <p className="script env-names">{names}</p>
      <div className="env">
        <div className="back" />
        <div className="letter">
          {letterTop && <span className="env-caps !text-[.55rem]">{letterTop}</span>}
          <span className="script text-3xl md:text-4xl mt-1">{letterMain}</span>
        </div>
        <div className="front" />
        <div className="flap" />
        <WaxSeal text={sealText} color={theme.seal || "#8fcfc8"} ink={theme.sealInk || "#ffffff"} className="env-seal" />
      </div>
      <p className="env-caps mt-9">Tap to open</p>
    </div>
  );
}
