"use client";
// The planner's envelope opening.
import type { WeddingData } from "@/lib/model";
import { fmtDate } from "@/lib/derive";
import { EnvelopeIntro } from "@/components/EnvelopeIntro";

export function Envelope({ data }: { data: WeddingData }) {
  const initials = (data.couple.monogram || `${data.couple.partner1[0] || ""}&${data.couple.partner2[0] || ""}`).slice(0, 5);
  return (
    <EnvelopeIntro
      storageKey="buk-envelope-opened"
      label="Open your BUK"
      from="You have mail from"
      names={`${data.couple.partner1} & ${data.couple.partner2}`}
      letterTop={data.demo ? "A fictional demo" : "Your BUK"}
      letterMain={data.date ? fmtDate(data.date, { month: "long", day: "numeric", year: "numeric" }) : "Our wedding"}
      sealText={initials}
    />
  );
}
