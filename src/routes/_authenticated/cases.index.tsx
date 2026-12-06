import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { casesQuery, meQuery, schoolsQuery, settingsQuery, studentDetailsQuery } from "@/lib/session";
import { canSeePrivateStudentDetails, isOverdue, type CaseStatus } from "@/lib/case-logic";
import { OverdueBadge, PriorityBadge, StatusBadge } from "@/components/case-badges";
import { StudentDetail } from "@/components/student-detail";
import { STATUSES, warningSignLabel } from "@/lib/constants";
import { Input } from "@/components/ui/input";

type Search = { status?: CaseStatus | undefined; q?: string | undefined; overdue?: boolean | undefined };

export const Route = createFileRoute("/_authenticated/cases/")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    status: STATUSES.some((x) => x.value === s["status"]) ? (s["status"] as CaseStatus) : undefined,
    q: typeof s["q"] === "string" ? s["q"] : undefined,
    overdue: s["overdue"] === true || s["overdue"] === "true" ? true : undefined,
  }),
  head: () => ({ meta: [{ title: "Cases — Watchman" }, { name: "description", content: "All flagged student cases." }, { property: "og:title", content: "Cases — Watchman" }, { property: "og:description", content: "All flagged student cases." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(casesQuery), context.queryClient.ensureQueryData(settingsQuery), context.queryClient.ensureQueryData(schoolsQuery), context.queryClient.ensureQueryData(studentDetailsQuery)]),
  component: CaseList,
});

function CaseList() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/cases/" });
  const { data: cases } = useSuspenseQuery(casesQuery);
  const { data: limits } = useSuspenseQuery(settingsQuery);
  const { data: schools } = useSuspenseQuery(schoolsQuery);
  const { data: me } = useSuspenseQuery(meQuery);
  const { data: studentDetails } = useSuspenseQuery(studentDetailsQuery);
  const canSeeDetails = canSeePrivateStudentDetails(me);
  const q = (search.q ?? "").toLowerCase();
  const rows = cases.filter((c) =>
    (!search.status || c.status === search.status) &&
    (!q || c.student_code.toLowerCase().includes(q) || c.case_number.toLowerCase().includes(q)) &&
    (!search.overdue || isOverdue(c.status, c.priority, c.updated_at, limits)));

  const chip = (active: boolean) => `rounded-full border px-3 py-1 text-sm ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-secondary"}`;

  return (
    <div className="space-y-6">
      <h1 className="heading-display text-4xl text-foreground">Cases</h1>
      <div className="flex flex-wrap items-center gap-2">
        <button className={chip(!search.status && !search.overdue)} onClick={() => navigate({ search: { q: search.q } })}>All</button>
        {STATUSES.map((s) => <button key={s.value} className={chip(search.status === s.value)} onClick={() => navigate({ search: (p) => ({ ...p, status: s.value }) })}>{s.label}</button>)}
        <button className={chip(!!search.overdue)} onClick={() => navigate({ search: (p) => ({ ...p, overdue: p.overdue ? undefined : true }) })}>Overdue</button>
        <Input className="ml-auto w-56" placeholder="Search code or case no." value={search.q ?? ""} onChange={(e) => navigate({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })} />
      </div>
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left text-muted-foreground">
            <tr><th className="p-3">Case</th><th className="p-3">Student</th><th className="p-3">School</th><th className="p-3">Warning signs</th><th className="p-3">Priority</th><th className="p-3">Status</th><th className="p-3">Flagged</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-muted-foreground">No cases match.</td></tr>}
            {rows.map((c) => {
              const details = studentDetails[c.id];
              return <tr key={c.id} className="hover:bg-secondary/40">
                <td className="p-3"><Link to="/cases/$caseId" params={{ caseId: c.id }} className="font-medium text-primary hover:underline">{c.case_number}</Link></td>
                <td className="p-3">
                  {c.student_code} <span className="text-muted-foreground">· {c.gender}</span>
                  {canSeeDetails && details && (
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      <StudentDetail name={details.fullName} code={c.student_code} cls={c.student_class} gender={c.gender} age={details.age} />
                    </div>
                  )}
                </td>
                <td className="p-3 text-muted-foreground">{schools.find((s) => s.id === c.school_id)?.school_number}</td>
                <td className="p-3 text-muted-foreground">{(c.warning_signs as string[]).map(warningSignLabel).join(", ")}</td>
                <td className="p-3"><PriorityBadge priority={c.priority} /></td>
                <td className="p-3"><div className="flex gap-1"><StatusBadge status={c.status} />{isOverdue(c.status, c.priority, c.updated_at, limits) && <OverdueBadge />}</div></td>
                <td className="p-3 text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
