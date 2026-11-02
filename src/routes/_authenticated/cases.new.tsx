import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { meQuery } from "@/lib/session";
import { effectivePriority, studentCodeError, type CasePriority } from "@/lib/case-logic";
import { ATTENDANCE_PROMPT_BELOW, CLASSES, GENDERS, PRIORITIES, WARNING_SIGNS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/_authenticated/cases/new")({
  head: () => ({ meta: [{ title: "Flag a student — Watchman" }, { name: "description", content: "Log early warning signs for a student." }, { property: "og:title", content: "Flag a student — Watchman" }, { property: "og:description", content: "Log early warning signs for a student." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: NewCase,
});

function NewCase() {
  const { data: me } = useSuspenseQuery(meQuery);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [code, setCode] = useState(me?.schoolNumber ? `${me.schoolNumber}-` : "");
  const [name, setName] = useState("");
  const [cls, setCls] = useState<string>("SS1");
  const [gender, setGender] = useState<string>("Female");
  const [signs, setSigns] = useState<string[]>([]);
  const [sensitive, setSensitive] = useState(false);
  const [priority, setPriority] = useState<CasePriority>("medium");
  const [attendance, setAttendance] = useState("");
  const [desc, setDesc] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [dup, setDup] = useState<{ id: string; case_number: string } | null>(null);
  const [busy, setBusy] = useState(false);

  if (!me || !me.schoolId || !(me.role === "teacher" || me.role === "school_admin")) {
    return <p className="text-muted-foreground">Only teachers and VP Academics can flag students.</p>;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setDup(null);
    const c = code.trim().toUpperCase();
    const codeErr = studentCodeError(c, me!.schoolNumber!);
    if (codeErr) return setErr(codeErr);
    if (!name.trim()) return setErr("Enter the student's name.");
    if (!signs.length) return setErr("Pick at least one warning sign.");
    setBusy(true);
    const { data: existing } = await supabase.rpc("find_open_case", { _school: me!.schoolId!, _code: c });
    if (existing?.length) { setBusy(false); return setDup(existing[0] ?? null); }
    const att = attendance ? Number(attendance) : null;
    const { data, error } = await supabase.from("cases").insert({
      case_number: "", school_id: me!.schoolId!, student_code: c, student_class: cls, gender,
      warning_signs: signs, sensitive_concern: sensitive, priority: effectivePriority(priority, sensitive),
      attendance_before: att, description: desc.trim(), flagged_by: me!.id, created_by: me!.id, last_updated_by: me!.id,
    }).select("id, case_number").single();
    setBusy(false);
    if (error) return setErr(error.message);
    const { error: nameError } = await supabase.from("case_student_names").insert({
      case_id: data.id, school_id: me!.schoolId!, full_name: name.trim(),
    });
    if (nameError) toast.error(`Case ${data.case_number} was created, but the student name could not be saved: ${nameError.message}`);
    await qc.invalidateQueries({ queryKey: ["cases"] });
    await qc.invalidateQueries({ queryKey: ["student-names"] });
    if (!nameError) toast.success(`Case ${data.case_number} created`);
    navigate({ to: "/cases/$caseId", params: { caseId: data.id } });
  }

  const sel = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";
  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="heading-display text-4xl text-foreground">Flag a student</h1>
        <p className="text-muted-foreground">Takes about two minutes. The name you enter stays private — everyone else works with the case code only.</p>
      </div>
      <div className="grid gap-4 rounded-xl border border-border bg-card p-6 sm:grid-cols-3">
        <div className="space-y-2 sm:col-span-3"><Label>Student code</Label><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder={`${me.schoolNumber}-SS2-017`} className="uppercase" /></div>
        <div className="space-y-2 sm:col-span-3">
          <Label>Student name (private)</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
          <p className="text-xs text-muted-foreground">Only teachers, VP Academics of this school and the programme admin can see the name. Everyone else works with the case code only.</p>
        </div>
        <div className="space-y-2"><Label>Class</Label><select className={sel} value={cls} onChange={(e) => setCls(e.target.value)}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="space-y-2"><Label>Gender</Label><select className={sel} value={gender} onChange={(e) => setGender(e.target.value)}>{GENDERS.map((g) => <option key={g}>{g}</option>)}</select></div>
        <div className="space-y-2"><Label>Attendance % (optional)</Label><Input type="number" min={0} max={100} value={attendance} onChange={(e) => setAttendance(e.target.value)} /></div>
        {attendance && Number(attendance) < ATTENDANCE_PROMPT_BELOW && <p className="text-xs text-priority-medium-foreground sm:col-span-3">Attendance below {ATTENDANCE_PROMPT_BELOW}% — consider adding "Absenteeism" as a sign.</p>}
      </div>
      <div className="space-y-3 rounded-xl border border-border bg-card p-6">
        <Label>Warning signs</Label>
        <div className="grid gap-2 sm:grid-cols-2">
          {WARNING_SIGNS.map((s) => (
            <label key={s.value} className="flex items-center gap-2 text-sm">
              <Checkbox checked={signs.includes(s.value)} onCheckedChange={(v) => setSigns((p) => (v ? [...p, s.value] : p.filter((x) => x !== s.value)))} />{s.label}
            </label>
          ))}
        </div>
        <label className="flex items-center gap-2 rounded-md bg-priority-high-soft p-3 text-sm text-priority-high-foreground">
          <Checkbox checked={sensitive} onCheckedChange={(v) => setSensitive(!!v)} /> Sensitive concern (abuse, safety, pregnancy) — always high priority
        </label>
        <div className="space-y-2"><Label>Priority</Label>
          <div className="flex gap-2">{PRIORITIES.map((p) => <Button key={p.value} type="button" size="sm" variant={effectivePriority(priority, sensitive) === p.value ? "default" : "outline"} disabled={sensitive} onClick={() => setPriority(p.value)}>{p.label}</Button>)}</div>
        </div>
        <div className="space-y-2"><Label>What have you noticed?</Label><Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} /></div>
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      {dup && <p className="rounded-md bg-priority-medium-soft p-3 text-sm text-priority-medium-foreground">This student already has an open case: <Link to="/cases/$caseId" params={{ caseId: dup.id }} className="font-semibold underline">{dup.case_number}</Link>. Add your notes there instead.</p>}
      <Button type="submit" disabled={busy} size="lg">{busy ? "Saving…" : "Submit flag"}</Button>
    </form>
  );
}
