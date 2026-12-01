"use client";
import { usePlanner } from "@/lib/store";
import { Page, Empty } from "@/components/planner/Shell";
import { uid } from "@/lib/model";

export default function Notes() {
  const { data, update } = usePlanner();
  if (!data) return null;
  return (
    <Page eyebrow="Everything else" title="Notes" lead="Questions for vendors, song ideas, little things you don't want to forget."
      actions={<button className="btn btn-dark" onClick={() => update("Added a note", (d) => { d.notes.unshift({ id: uid(), title: "New note", body: "" }); })}>+ New note</button>}>
      {data.notes.length === 0 && <Empty>No notes yet.</Empty>}
      <div className="grid md:grid-cols-2 gap-5">
        {data.notes.map((n) => (
          <article key={n.id} className="sheet p-6 group">
            <input className="p-input display text-2xl" aria-label="Note title" defaultValue={n.title}
              onBlur={(e) => e.target.value !== n.title && update("Renamed a note", (d) => { d.notes.find((x) => x.id === n.id)!.title = e.target.value; })} />
            <textarea className="p-input mt-2 min-h-32 leading-relaxed resize-y" aria-label="Note" placeholder="Write anything…" defaultValue={n.body}
              onBlur={(e) => e.target.value !== n.body && update(`Edited “${n.title}”`, (d) => { d.notes.find((x) => x.id === n.id)!.body = e.target.value; })} />
            <button className="text-xs underline text-espresso-soft mt-2" onClick={() => update(`Deleted “${n.title}”`, (d) => { d.notes = d.notes.filter((x) => x.id !== n.id); })}>Delete</button>
          </article>
        ))}
      </div>
    </Page>
  );
}
