import { cn } from "@/lib/utils";

const colors: Record<string, string> = {
  pending: "bg-amber-900/50 text-amber-300",
  approved: "bg-green-900/50 text-green-300",
  verified: "bg-green-900/50 text-green-300",
  confirmed: "bg-green-900/50 text-green-300",
  active: "bg-blue-900/50 text-blue-300",
  completed: "bg-zinc-700 text-zinc-300",
  cancelled: "bg-red-900/50 text-red-300",
  rejected: "bg-red-900/50 text-red-300",
  unavailable: "bg-red-900/50 text-red-300",
};

export function Badge({ status }: { status: string }) {
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-xs capitalize", colors[status] || "bg-zinc-700 text-zinc-300")}>
      {status}
    </span>
  );
}
