"use client";
// The planner's envelope opening.
import type { WeddingData } from "@/lib/model";
import { familyName } from "@/lib/model";
import { EnvelopeIntro } from "@/components/EnvelopeIntro";

export function Envelope({ data }: { data: WeddingData }) {
  return (
    <EnvelopeIntro
      storageKey="buk-envelope-opened"
      label="Open your BUK"
      from="You have mail from"
      names="BUK Bridal Co."
      letterTop="Welcome to your BUK"
      letterMain={familyName(data)}
      sealText="B"
    />
  );
}
