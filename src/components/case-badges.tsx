import { cn } from "@/lib/utils";
import type { CasePriority, CaseStatus } from "@/lib/case-logic";
import { statusLabel } from "@/lib/constants";

const STATUS_CLS: Record<CaseStatus, string> = {
  flagged: "bg-case-flagged text-case-flagged-foreground",
  in_follow_up: "bg-case-followup text-case-followup-foreground",
  referred: "bg-case-referred text-case-referred-foreground",
  resolved: "bg-case-resolved text-case-resolved-foreground",
};
const PRIO_CLS: Record<CasePriority, string> = {
  high: "bg-priority-high-soft text-priority-high-foreground",
  medium: "bg-priority-medium-soft text-priority-medium-foreground",
  low: "bg-priority-low-soft text-priority-low-foreground",
};

export function StatusBadge({ status }: { status: CaseStatus }) {
  return <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_CLS[status])}>{statusLabel(status)}</span>;
}
export function PriorityBadge({ priority }: { priority: CasePriority }) {
  return <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", PRIO_CLS[priority])}>{priority}</span>;
}
export function OverdueBadge() {
  return <span className="rounded-full bg-case-overdue-soft px-2.5 py-0.5 text-xs font-semibold text-case-overdue-foreground">Overdue</span>;
}
