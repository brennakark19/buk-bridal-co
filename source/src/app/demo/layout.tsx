import { PlannerProvider } from "@/lib/store";
import { Shell } from "@/components/planner/Shell";

export const metadata = { title: "Planner demo" };

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <PlannerProvider>
      <Shell>{children}</Shell>
    </PlannerProvider>
  );
}
