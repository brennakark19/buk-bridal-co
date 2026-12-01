"use client";
// Live, scaled-down preview of another page inside a device frame.
import { useEffect, useRef, useState } from "react";

export function ScaledFrame({ src, title, width = 1280, height = 820, className = "" }: { src: string; title: string; width?: number; height?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={box} className={`relative overflow-hidden ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <iframe src={src} title={title} loading="lazy" tabIndex={-1}
        className="absolute top-0 left-0 origin-top-left border-0 pointer-events-none"
        style={{ width, height, transform: `scale(${scale})` }} />
    </div>
  );
}
