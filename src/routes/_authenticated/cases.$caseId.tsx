import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { meQuery, partnersQuery, settingsQuery, staffNamesQuery, studentDetailsQuery, type PrivateStudentDetails } from "@/lib/session";
import { canAssignSocialWorker, canFullyManageCase, canMarkStudentGraduated, canReferToPartner, canSeePrivateStudentDetails, effectivePriority, isOverdue, type CaseOutcome, type CasePriority, type UpdateAction } from "@/lib/case-logic";
import { ATTENDANCE_PROMPT_BELOW, CLASSES, GENDERS, OUTCOMES, PRIORITIES, REFERRAL_SERVICES, UPDATE_ACTIONS, WARNING_SIGNS, outcomeLabel, updateActionLabel, warningSignLabel } from "@/lib/constants";
import { StudentDetail } from "@/components/student-detail";
import type { Me } from "@/lib/session";
import type { Database } from "@/integrations/supabase/types";
import { OverdueBadge, PriorityBadge, StatusBadge } from "@/components/case-badges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

const caseQuery = (id: string) => queryOptions({
  queryKey: ["cases", id],
  queryFn: async () => {
    const { data, error } = await supabase.from("cases").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    const { data: updates } = await supabase.from("case_updates").select("*").eq("case_id", id).order("created_at", { ascending: false });
    return { c: data, updates: updates ?? [] };
  },
});

export const Route = createFileRoute("/_authenticated/cases/$caseId")({
  head: () => ({ meta: [{ title: "Case details — Watchman" }, { name: "description", content: "Case follow-up, referral and outcome." }, { property: "og:title", content: "Case details — Watchman" }, { property: "og:description", content: "Case follow-up, referral and outcome." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context, params }) => Promise.all([context.queryClient.ensureQueryData(caseQuery(params.caseId)), context.queryClient.ensureQueryData(partnersQuery), context.queryClient.ensureQueryData(settingsQuery), context.queryClient.ensureQueryData(studentDetailsQuery)]),
  component: CaseDetail,
  errorComponent: ({ error }) => <p className="text-destructive">{(error as Error).message}</p>,
  notFoundComponent: () => <p>Case not found.</p>,
});

const sel = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";

type CaseRow = Database["public"]["Tables"]["cases"]["Row"];

/** Teachers and VP Academics can edit every detail of the case and delete it. */
function EditCaseSection({ c, me, details }: { c: CaseRow; me: Me; details: PrivateStudentDetails | undefined }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [nameVal, setNameVal] = useState(details?.fullName ?? "");
  const [ageVal, setAgeVal] = useState(details?.age == null ? "" : String(details.age));
  const [cls, setCls] = useState(c.student_class);
  const [gender, setGender] = useState(c.gender);
  const [signs, setSigns] = useState<string[]>((c.warning_signs as string[]) ?? []);
  const [sensitive, setSensitive] = useState(c.sensitive_concern);
  const [priority, setPriority] = useState<CasePriority>(c.priority);
  const [attendance, setAttendance] = useState(c.attendance_before != null ? String(c.attendance_before) : "");
  const [desc, setDesc] = useState(c.description);
  const [confirming, setConfirming] = useState(false);
  const [confirmingGraduation, setConfirmingGraduation] = useState(false);
  const [busy, setBusy] = useState(false);

  async function save() {
    const ageValue = ageVal.trim() === "" ? null : Number(ageVal);
    if (ageValue !== null && (!Number.isInteger(ageValue) || ageValue < 0)) {
      toast.error("Enter the student's age in whole years.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("cases").update({
      student_class: cls, gender, warning_signs: signs, sensitive_concern: sensitive,
      priority: effectivePriority(priority, sensitive),
      attendance_before: attendance ? Number(attendance) : null,
      description: desc.trim(), last_updated_by: me.id, updated_at: new Date().toISOString(),
    }).eq("id", c.id);
    let nameErr: string | null = null;
    if (!error && nameVal.trim()) {
      const { data: existing } = await supabase.from("case_student_names").select("case_id").eq("case_id", c.id).maybeSingle();
      const r = existing
        ? await supabase.from("case_student_names").update({ full_name: nameVal.trim(), age: ageValue }).eq("case_id", c.id)
        : await supabase.from("case_student_names").insert({ case_id: c.id, school_id: c.school_id, full_name: nameVal.trim(), age: ageValue });
      nameErr = r.error?.message ?? null;
    }
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (nameErr) {
      toast.error(`Case saved, but the private student details could not be updated: ${nameErr}`);
      return;
    }
    toast.success("Case updated");
    setEditing(false);
    await qc.invalidateQueries({ queryKey: ["cases"] });
    await qc.invalidateQueries({ queryKey: ["student-details"] });
  }

  async function remove() {
    setBusy(true);
    const { error } = await supabase.rpc("delete_case", { p_case_id: c.id });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Case deleted");
    await qc.invalidateQueries({ queryKey: ["cases"] });
    await qc.invalidateQueries({ queryKey: ["student-details"] });
    navigate({ to: "/cases" });
  }

  async function markGraduated() {
    setBusy(true);
    const now = new Date().toISOString();
    const { error } = await supabase.from("cases").update({
      status: "resolved",
      outcome: "graduated",
      date_resolved: now,
      last_updated_by: me.id,
      updated_at: now,
    }).eq("id", c.id);
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Student marked as graduated");
    setConfirmingGraduation(false);
    await qc.invalidateQueries({ queryKey: ["cases"] });
  }

  if (!editing) return (
    <section className="space-y-2 rounded-xl border border-border bg-card p-6">
      <h2 className="font-semibold">Edit case</h2>
      <p className="text-xs text-muted-foreground">Update the details, the private name, or remove this case entirely.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setEditing(true)}>Edit details</Button>
        {confirming ? (
          <>
            <Button variant="destructive" onClick={remove} disabled={busy}>{busy ? "Deleting…" : "Confirm delete"}</Button>
            <Button variant="ghost" onClick={() => setConfirming(false)} disabled={busy}>Cancel</Button>
          </>
        ) : (
          <Button variant="ghost" className="text-destructive" onClick={() => setConfirming(true)}>Delete case…</Button>
        )}
      </div>
      {confirming && <p className="text-xs text-priority-high-foreground">Deleting permanently removes this case, its follow-up record and the private student name.</p>}
      {c.status !== "resolved" && canMarkStudentGraduated(me) && (
        <div className="space-y-2 border-t border-border pt-3">
          {confirmingGraduation ? (
            <>
              <p className="text-sm text-muted-foreground">Mark this student as graduated and resolve the case?</p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={markGraduated} disabled={busy}>{busy ? "Saving…" : "Confirm graduation"}</Button>
                <Button variant="ghost" onClick={() => setConfirmingGraduation(false)} disabled={busy}>Cancel</Button>
              </div>
            </>
          ) : (
            <Button variant="outline" onClick={() => setConfirmingGraduation(true)}>Mark student as graduated</Button>
          )}
        </div>
      )}
    </section>
  );

  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-6">
      <h2 className="font-semibold">Edit case</h2>
      <div className="space-y-2">
        <Label>Student name (private)</Label>
        <Input value={nameVal} onChange={(e) => setNameVal(e.target.value)} placeholder="Full name" />
        <p className="text-xs text-muted-foreground">The case code cannot be changed. Only teachers and VP Academics at this school, and the programme admin, can see these details.</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2"><Label>Class</Label><select className={sel} value={cls} onChange={(e) => setCls(e.target.value)}>{CLASSES.map((x) => <option key={x}>{x}</option>)}</select></div>
        <div className="space-y-2"><Label>Gender</Label><select className={sel} value={gender} onChange={(e) => setGender(e.target.value)}>{GENDERS.map((g) => <option key={g}>{g}</option>)}</select></div>
        <div className="space-y-2"><Label>Age (private)</Label><Input type="number" min={0} step={1} value={ageVal} onChange={(e) => setAgeVal(e.target.value)} /></div>
        <div className="space-y-2"><Label>Attendance %</Label><Input type="number" min={0} max={100} value={attendance} onChange={(e) => setAttendance(e.target.value)} /></div>
      </div>
      {attendance && Number(attendance) < ATTENDANCE_PROMPT_BELOW && <p className="text-xs text-priority-medium-foreground">Attendance below {ATTENDANCE_PROMPT_BELOW}% — consider adding "Absenteeism" as a sign.</p>}
      <Label>Warning signs</Label>
      <div className="grid gap-2 sm:grid-cols-2">
        {WARNING_SIGNS.map((s) => (
          <label key={s.value} className="flex items-center gap-2 text-sm">
            <Checkbox checked={signs.includes(s.value)} onCheckedChange={(v) => setSigns((p) => (v ? [...p, s.value] : p.filter((x) => x !== s.value)))} />{s.label}
          </label>
        ))}
      </div>
      <label className="flex items-center gap-2 rounded-md bg-priority-high-soft p-3 text-sm text-priority-high-foreground">
        <Checkbox checked={sensitive} onCheckedChange={(v) => setSensitive(!!v)} /> Sensitive concern — always high priority
      </label>
      <div className="space-y-2"><Label>Priority</Label>
        <div className="flex gap-2">{PRIORITIES.map((p) => <Button key={p.value} type="button" size="sm" variant={effectivePriority(priority, sensitive) === p.value ? "default" : "outline"} disabled={sensitive} onClick={() => setPriority(p.value)}>{p.label}</Button>)}</div>
      </div>
      <div className="space-y-2"><Label>What have you noticed?</Label><Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} /></div>
      <div className="flex gap-2">
        <Button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save changes"}</Button>
        <Button variant="ghost" onClick={() => setEditing(false)} disabled={busy}>Cancel</Button>
      </div>
    </section>
  );
}

function CaseDetail() {
  const { caseId } = Route.useParams();
  const qc = useQueryClient();
  const { data: { c, updates } } = useSuspenseQuery(caseQuery(caseId));
  const { data: me } = useSuspenseQuery(meQuery);
  const { data: studentDetails } = useSuspenseQuery(studentDetailsQuery);
  const { data: partners } = useSuspenseQuery(partnersQuery);
  const { data: limits } = useSuspenseQuery(settingsQuery);
  const ids = c ? [c.flagged_by, c.assigned_to, ...updates.map((u) => u.author)].filter(Boolean) as string[] : [];
  const { data: names = {} } = useQuery(staffNamesQuery([...new Set(ids)]));
  const { data: staff = [] } = useQuery({
    queryKey: ["assignable_social_workers", me?.id],
    queryFn: async () => {
      if (!canAssignSocialWorker(me?.role)) return [];
      const [{ data: profiles, error: profileError }, { data: roles, error: rolesError }] = await Promise.all([
        supabase.from("profiles").select("id, full_name").eq("active", true),
        supabase.from("user_roles").select("user_id").eq("role", "social_worker"),
      ]);
      if (profileError) throw profileError;
      if (rolesError) throw rolesError;
      const socialWorkerIds = new Set((roles ?? []).map((role) => role.user_id));
      return (profiles ?? []).filter((profile) => socialWorkerIds.has(profile.id));
    },
  });

  const [action, setAction] = useState<UpdateAction>("student_meeting");
  const [notes, setNotes] = useState("");
  const [svc, setSvc] = useState("counseling");
  const [partner, setPartner] = useState("");
  const [refNotes, setRefNotes] = useState("");
  const [outcome, setOutcome] = useState<CaseOutcome>("back_on_track");
  const [attAfter, setAttAfter] = useState("");
  const [busy, setBusy] = useState(false);

  if (!c || !me) return <p className="text-muted-foreground">Case not found or you don't have access.</p>;
  const canManage = me.role !== "teacher";
  const details = studentDetails[c.id];
  const canAssign = canAssignSocialWorker(me.role);
  const canRefer = canReferToPartner(me.role);
  const open = c.status !== "resolved";
  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: ["cases"] })]);

  async function run(fn: () => Promise<{ error: { message: string } | null }>, ok: string) {
    setBusy(true);
    const { error } = await fn();
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(ok);
    await refresh();
  }

  const logUpdate = () => run(async () => {
    const r = await supabase.rpc("add_case_update", { p_case_id: c.id, p_action: action, p_notes: notes });
    if (!r.error) setNotes("");
    return r;
  }, "Update logged");

  const assign = (uid: string) => run(async () => supabase.from("cases").update({ assigned_to: uid || null, last_updated_by: me.id, updated_at: new Date().toISOString() }).eq("id", c.id), "Assignment saved");

  const refer = () => run(async () => {
    if (!partner) return { error: { message: "Choose a partner" } };
    const r = await supabase.from("cases").update({ status: "referred", referral_service: svc, referral_partner_id: partner, referral_notes: refNotes, date_referred: new Date().toISOString(), last_updated_by: me.id }).eq("id", c.id);
    if (r.error) return r;
    const pName = partners.find((p) => p.id === partner)?.name ?? "";
    return supabase.rpc("add_case_update", { p_case_id: c.id, p_action: "referral", p_notes: `Referred to ${pName}. ${refNotes}`.trim() });
  }, "Case referred");

  const resolve = () => run(async () => supabase.from("cases").update({ status: "resolved", outcome, attendance_after: attAfter ? Number(attAfter) : null, date_resolved: new Date().toISOString(), last_updated_by: me.id, updated_at: new Date().toISOString() }).eq("id", c.id), "Case resolved");

  const partnerName = partners.find((p) => p.id === c.referral_partner_id)?.name;
  const workers = staff;

  return (
    <div className="space-y-6">
      <Link to="/cases" className="text-sm text-muted-foreground hover:underline">← All cases</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="heading-display text-4xl text-foreground">{c.case_number}</h1>
        <StatusBadge status={c.status} /><PriorityBadge priority={c.priority} />
        {isOverdue(c.status, c.priority, c.updated_at, limits) && <OverdueBadge />}
        {c.sensitive_concern && <span className="rounded-full bg-priority-high-soft px-2.5 py-0.5 text-xs font-medium text-priority-high-foreground">Sensitive</span>}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-border bg-card p-6">
            <dl className="grid gap-4 text-sm sm:grid-cols-3">
              <div><dt className="text-muted-foreground">Student</dt><dd className="font-medium">
                {c.student_code}
                {canSeePrivateStudentDetails(me) && (
                  details
                    ? <div className="mt-0.5"><StudentDetail name={details.fullName} code={c.student_code} cls={c.student_class} gender={c.gender} age={details.age} className="text-sm" /></div>
                    : <div className="mt-0.5 text-xs font-normal text-muted-foreground">Name not recorded</div>
                )}
              </dd></div>
              <div><dt className="text-muted-foreground">Class · Gender</dt><dd className="font-medium">{c.student_class} · {c.gender}</dd></div>
              <div><dt className="text-muted-foreground">Flagged by</dt><dd className="font-medium">{names[c.flagged_by] ?? "—"} · {new Date(c.created_at).toLocaleDateString()}</dd></div>
              <div><dt className="text-muted-foreground">Attendance before</dt><dd className="font-medium">{c.attendance_before ?? "—"}{c.attendance_before != null && "%"}</dd></div>
              <div><dt className="text-muted-foreground">Attendance after</dt><dd className="font-medium">{c.attendance_after ?? "—"}{c.attendance_after != null && "%"}</dd></div>
              <div><dt className="text-muted-foreground">Assigned to</dt><dd className="font-medium">{c.assigned_to ? names[c.assigned_to] ?? "…" : "Unassigned"}</dd></div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">{(c.warning_signs as string[]).map((w) => <span key={w} className="rounded-md bg-secondary px-2 py-1 text-xs">{warningSignLabel(w)}</span>)}</div>
            {c.description && <p className="mt-4 text-sm text-foreground">{c.description}</p>}
            {c.status === "referred" || c.referral_partner_id ? <p className="mt-4 rounded-md bg-case-referred p-3 text-sm text-case-referred-foreground">Referred to <b>{partnerName}</b> ({c.referral_service}) on {c.date_referred && new Date(c.date_referred).toLocaleDateString()}. {c.referral_notes}</p> : null}
            {c.outcome && <p className="mt-4 rounded-md bg-case-resolved p-3 text-sm text-case-resolved-foreground">Outcome: <b>{outcomeLabel(c.outcome)}</b> on {c.date_resolved && new Date(c.date_resolved).toLocaleDateString()}</p>}
          </section>

          {open && (
            <section className="space-y-3 rounded-xl border border-border bg-card p-6">
              <h2 className="font-semibold">Log follow-up</h2>
              <select className={sel} value={action} onChange={(e) => setAction(e.target.value as UpdateAction)}>{UPDATE_ACTIONS.filter((a) => a.value !== "referral").map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}</select>
              <Textarea rows={3} placeholder="What happened?" value={notes} onChange={(e) => setNotes(e.target.value)} />
              <Button onClick={logUpdate} disabled={busy}>Save update</Button>
            </section>
          )}

          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-semibold">Timeline</h2>
            <ol className="mt-4 space-y-4 border-l border-border pl-4">
              {updates.map((u) => (
                <li key={u.id}><div className="text-sm font-medium">{updateActionLabel(u.action)} <span className="font-normal text-muted-foreground">· {names[u.author] ?? "…"} · {new Date(u.created_at).toLocaleString()}</span></div>{u.notes && <p className="text-sm text-muted-foreground">{u.notes}</p>}</li>
              ))}
              <li><div className="text-sm font-medium">Flagged <span className="font-normal text-muted-foreground">· {new Date(c.created_at).toLocaleString()}</span></div></li>
            </ol>
          </section>
        </div>

        {(canManage || canFullyManageCase(me)) && (
          <aside className="space-y-6">
            {canFullyManageCase(me) && <EditCaseSection c={c} me={me} details={details} />}
            {canManage && open && (
            <>
            {canAssign && (
            <section className="space-y-2 rounded-xl border border-border bg-card p-6">
              <h2 className="font-semibold">Assign social worker</h2>
              <select className={sel} value={c.assigned_to ?? ""} onChange={(e) => assign(e.target.value)} disabled={busy}>
                <option value="">Unassigned</option>
                {workers.map((w) => <option key={w.id} value={w.id}>{w.full_name}</option>)}
              </select>
            </section>
            )}
            {canRefer && (
            <section className="space-y-2 rounded-xl border border-border bg-card p-6">
              <h2 className="font-semibold">Refer to partner</h2>
              <Label>Service</Label>
              <select className={sel} value={svc} onChange={(e) => setSvc(e.target.value)}>{REFERRAL_SERVICES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
              <Label>Partner</Label>
              <select className={sel} value={partner} onChange={(e) => setPartner(e.target.value)}><option value="">Choose…</option>{partners.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
              <Textarea rows={2} placeholder="Referral notes" value={refNotes} onChange={(e) => setRefNotes(e.target.value)} />
              <Button variant="outline" onClick={refer} disabled={busy}>Refer case</Button>
            </section>
            )}
            <section className="space-y-2 rounded-xl border border-border bg-card p-6">
              <h2 className="font-semibold">Resolve case</h2>
              <select className={sel} value={outcome} onChange={(e) => setOutcome(e.target.value as CaseOutcome)}>{OUTCOMES.filter((o) => o.value !== "graduated").map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
              <Label>Attendance after (%)</Label>
              <Input type="number" min={0} max={100} value={attAfter} onChange={(e) => setAttAfter(e.target.value)} />
              <Button onClick={resolve} disabled={busy}>Mark resolved</Button>
            </section>
            </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
