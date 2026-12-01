"use client";
// Client-side store for the planner. In demo mode data stays in this browser
// (localStorage). Every change is recorded in recent activity and can be undone.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { normalize, type WeddingData } from "./model";
import { demoWedding } from "./demo";

const KEY = "buk-planner-v2";

type Ctx = {
  data: WeddingData | null;
  status: "loading" | "ready" | "error";
  error?: string;
  update: (summary: string, fn: (d: WeddingData) => void) => void;
  undo: () => void;
  canUndo: boolean;
  lastChange?: string;
  reset: () => void;
  replace: (d: WeddingData) => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<WeddingData | null>(null);
  const [status, setStatus] = useState<Ctx["status"]>("loading");
  const [error, setError] = useState<string>();
  const history = useRef<{ snap: string; summary: string }[]>([]);
  const [undoInfo, setUndoInfo] = useState<{ n: number; last?: string }>({ n: 0 });
  const sync = () => setUndoInfo({ n: history.current.length, last: history.current.at(-1)?.summary });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? (JSON.parse(raw) as WeddingData) : null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once on mount
      setData(parsed?.version === 2 ? normalize(parsed) : demoWedding());
      setStatus("ready");
    } catch {
      setData(demoWedding());
      setStatus("ready");
      setError("Saved data couldn't be read, so the demo was loaded instead.");
    }
  }, []);

  useEffect(() => {
    if (!data) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- surface storage failures to the UI
      setError("Your browser storage is full or blocked — recent changes may not be saved.");
    }
  }, [data]);

   
  const update = useCallback((summary: string, fn: (d: WeddingData) => void) => {
    setData((prev) => {
      if (!prev) return prev;
      history.current.push({ snap: JSON.stringify(prev), summary });
      if (history.current.length > 30) history.current.shift();
      const next = structuredClone(prev);
      fn(next);
      next.activity = [{ at: new Date().toISOString(), text: summary }, ...next.activity].slice(0, 50);
      return next;
    });
    queueMicrotask(sync);
  }, []);

   
  const undo = useCallback(() => {
    const last = history.current.pop();
    if (last) setData(JSON.parse(last.snap));
    sync();
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      data, status, error, update, undo,
      canUndo: undoInfo.n > 0,
      lastChange: undoInfo.last,
      reset: () => { history.current = []; setUndoInfo({ n: 0 }); setData(demoWedding()); },
      replace: (d) => { history.current = []; setUndoInfo({ n: 0 }); setData(normalize(d)); },
    }),
    [data, status, error, update, undo, undoInfo],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function usePlanner() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("usePlanner must be inside PlannerProvider");
  return c;
}

export const STORAGE_KEY = KEY;
