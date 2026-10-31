import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { casesQuery, meQuery, settingsQuery } from "@/lib/session";
import { daysToFirstFollowup, isOverdue } from "@/lib/case-logic";
import { OverdueBadge, PriorityBadge, StatusBadge } from "@/components/case-badges";
import { STATUSES } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Watchman" }, { name: "description", content: "Key programme numbers and overdue cases." }, { property: "og:title", content: "Dashboard — Watchman" }, { property: "og:description", content: "Key programme numbers and overdue cases." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(casesQuery), context.queryClient.ensureQueryData(settingsQuery)]),
  component: Dashboard,
});

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="heading-display mt-2 text-4xl text-foreground">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
    </div>
  );
}

function Dashboard() {
  const { data: cases } = useSuspenseQuery(casesQuery);
  const { data: limits } = useSuspenseQuery(settingsQuery);
  const { data: me } = useSuspenseQuery(meQuery);

  const followed = cases.filter((c) => c.first_followup_at);
  const avgFollow = followed.length ? followed.reduce((s, c) => s + daysToFirstFollowup(c.created_at, c.first_followup_at!), 0) / followed.length : null;
  const resolved = cases.filter((c) => c.status === "resolved");
  const onTrack = resolved.filter((c) => c.outcome === "back_on_track").length;
  const att = resolved.filter((c) => c.attendance_before != null && c.attendance_after != null);
  const attChange = att.length ? att.reduce((s, c) => s + (Number(c.attendance_after) - Number(c.attendance_before)), 0) / att.length : null;
  const overdue = cases.filter((c) => isOverdue(c.status, c.priority, c.updated_at, limits));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="heading-display text-4xl text-foreground">Welcome, {me?.fullName.split(" ").slice(-1)[0]}</h1>
        <p className="mt-1 text-muted-foreground">{me?.schoolName ?? "All schools"} at a glance.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Students flagged" value={String(cases.length)} hint={`${cases.length - resolved.length} still open`} />
        <Stat label="Avg. days to first follow-up" value={avgFollow == null ? "—" : avgFollow.toFixed(1)} hint={`${followed.length} cases followed up`} />
        <Stat label="Back on track" value={resolved.length ? `${Math.round((onTrack / resolved.length) * 100)}%` : "—"} hint={`of ${resolved.length} resolved cases`} />
        <Stat label="Attendance change" value={attChange == null ? "—" : `${attChange > 0 ? "+" : ""}${attChange.toFixed(0)} pts`} hint="before vs after, resolved cases" />
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {STATUSES.map((s) => (
          <div key={s.value} className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3">
            <StatusBadge status={s.value} />
            <span className="text-xl font-semibold text-foreground">{cases.filter((c) => c.status === s.value).length}</span>
          </div>
        ))}
      </div>
      <section>
        <h2 className="text-lg font-semibold text-foreground">Overdue cases ({overdue.length})</h2>
        <p className="text-sm text-muted-foreground">No activity for over {limits.high} days (high priority) or {limits.other} days (others).</p>
        <div className="mt-3 divide-y divide-border rounded-xl border border-border bg-card">
          {overdue.length === 0 && <p className="p-4 text-sm text-muted-foreground">Nothing overdue — great work.</p>}
          {overdue.map((c) => (
            <Link key={c.id} to="/cases/$caseId" params={{ caseId: c.id }} className="flex flex-wrap items-center gap-3 p-4 hover:bg-secondary/50">
              <span className="font-medium text-foreground">{c.case_number}</span>
              <span className="text-sm text-muted-foreground">{c.student_code}</span>
              <StatusBadge status={c.status} /><PriorityBadge priority={c.priority} /><OverdueBadge />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
