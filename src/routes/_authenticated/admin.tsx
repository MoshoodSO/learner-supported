import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { createSchool, createStaff, listStaff, savePartner, saveSettings, setStaffActive } from "@/lib/admin.functions";
import { meQuery, partnersQuery, schoolsQuery, settingsQuery } from "@/lib/session";
import { REFERRAL_SERVICES, ROLE_LABELS } from "@/lib/constants";
import type { AppRole } from "@/lib/case-logic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — Watchman" }, { name: "description", content: "Manage schools, staff access codes, partners and overdue limits." }, { property: "og:title", content: "Admin — Watchman" }, { property: "og:description", content: "Manage schools, staff, partners and settings." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(schoolsQuery), context.queryClient.ensureQueryData(partnersQuery), context.queryClient.ensureQueryData(settingsQuery)]),
  component: Admin,
});

const sel = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";

function Admin() {
  const { data: me } = useSuspenseQuery(meQuery);
  if (me?.role !== "team_admin") return <p className="text-muted-foreground">Only team admins can open this page.</p>;
  return (
    <div className="space-y-6">
      <h1 className="heading-display text-4xl text-foreground">Admin</h1>
      <Tabs defaultValue="staff">
        <TabsList><TabsTrigger value="staff">Users & codes</TabsTrigger><TabsTrigger value="schools">Schools</TabsTrigger><TabsTrigger value="partners">Partners</TabsTrigger><TabsTrigger value="settings">Overdue limits</TabsTrigger></TabsList>
        <TabsContent value="staff"><Staff /></TabsContent>
        <TabsContent value="schools"><Schools /></TabsContent>
        <TabsContent value="partners"><Partners /></TabsContent>
        <TabsContent value="settings"><Settings /></TabsContent>
      </Tabs>
    </div>
  );
}

function Staff() {
  const qc = useQueryClient();
  const list = useServerFn(listStaff);
  const create = useServerFn(createStaff);
  const toggle = useServerFn(setStaffActive);
  const { data: staff = [], error: staffError, isPending: staffLoading } = useQuery({ queryKey: ["staff"], queryFn: () => list() });
  const { data: schools } = useSuspenseQuery(schoolsQuery);
  const [name, setName] = useState("");
  const [role, setRole] = useState<AppRole>("teacher");
  const [school, setSchool] = useState("");
  const [newCode, setNewCode] = useState<string | null>(null);

  async function add() {
    try {
      const r = await create({ data: { fullName: name, role, schoolId: school || null } });
      setNewCode(r.code); setName("");
      qc.invalidateQueries({ queryKey: ["staff"] });
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-xl border border-border bg-card p-6 sm:grid-cols-4">
        <div className="space-y-1"><Label>Full name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="space-y-1"><Label>Role</Label><select className={sel} value={role} onChange={(e) => setRole(e.target.value as AppRole)}>{Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div className="space-y-1"><Label>School</Label><select className={sel} value={school} onChange={(e) => setSchool(e.target.value)} disabled={role === "team_admin"}><option value="">—</option>{schools.map((s) => <option key={s.id} value={s.id}>{s.school_number} · {s.name}</option>)}</select></div>
        <div className="flex items-end"><Button onClick={add} className="w-full">Create & get code</Button></div>
        {newCode && <p className="rounded-md bg-case-resolved p-3 text-sm text-case-resolved-foreground sm:col-span-4">New access code: <b className="font-mono text-base">{newCode}</b> — share it privately with the staff member.</p>}
      </div>
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        {staffError ? (
          <p role="alert" className="p-4 text-sm text-destructive">
            Staff contacts couldn’t be loaded: {staffError instanceof Error ? staffError.message : "Please check the server configuration."}
          </p>
        ) : staffLoading ? (
          <p className="p-4 text-sm text-muted-foreground">Loading staff contacts…</p>
        ) : staff.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">No staff contacts found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-left text-muted-foreground"><tr><th className="p-3">Name</th><th className="p-3">Role</th><th className="p-3">School</th><th className="p-3">Access code</th><th className="p-3"></th></tr></thead>
            <tbody className="divide-y divide-border">
              {staff.map((p) => (
                <tr key={p.id} className={p.active ? "" : "opacity-50"}>
                  <td className="p-3 font-medium">{p.full_name}</td>
                  <td className="p-3">{p.role ? ROLE_LABELS[p.role] : "—"}</td>
                  <td className="p-3">{schools.find((s) => s.id === p.school_id)?.school_number ?? "All"}</td>
                  <td className="p-3 font-mono">{p.access_code}</td>
                  <td className="p-3 text-right"><Button size="sm" variant="outline" onClick={async () => { try { await toggle({ data: { userId: p.id, active: !p.active } }); qc.invalidateQueries({ queryKey: ["staff"] }); } catch (e) { toast.error((e as Error).message); } }}>{p.active ? "Deactivate" : "Reactivate"}</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Schools() {
  const qc = useQueryClient();
  const create = useServerFn(createSchool);
  const { data: schools } = useSuspenseQuery(schoolsQuery);
  const [name, setName] = useState("");
  const [num, setNum] = useState("");
  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-xl border border-border bg-card p-6 sm:grid-cols-3">
        <div className="space-y-1"><Label>School name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="space-y-1"><Label>School number</Label><Input value={num} onChange={(e) => setNum(e.target.value)} placeholder="S04" /></div>
        <div className="flex items-end"><Button className="w-full" onClick={async () => { try { await create({ data: { name, schoolNumber: num } }); setName(""); setNum(""); qc.invalidateQueries({ queryKey: ["schools"] }); toast.success("School added"); } catch (e) { toast.error((e as Error).message); } }}>Add school</Button></div>
      </div>
      <ul className="divide-y divide-border rounded-xl border border-border bg-card">{schools.map((s) => <li key={s.id} className="p-3 text-sm"><b>{s.school_number}</b> · {s.name}</li>)}</ul>
    </div>
  );
}

function Partners() {
  const qc = useQueryClient();
  const save = useServerFn(savePartner);
  const { data: partners } = useSuspenseQuery(partnersQuery);
  const [f, setF] = useState({ name: "", serviceType: "counseling", contactPerson: "", contactDetail: "" });
  const done = () => qc.invalidateQueries({ queryKey: ["partners"] });
  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-xl border border-border bg-card p-6 sm:grid-cols-5">
        <Input placeholder="Organisation" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <select className={sel} value={f.serviceType} onChange={(e) => setF({ ...f, serviceType: e.target.value })}>{REFERRAL_SERVICES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
        <Input placeholder="Contact person" value={f.contactPerson} onChange={(e) => setF({ ...f, contactPerson: e.target.value })} />
        <Input placeholder="Phone / email" value={f.contactDetail} onChange={(e) => setF({ ...f, contactDetail: e.target.value })} />
        <Button onClick={async () => { try { await save({ data: f }); setF({ name: "", serviceType: "counseling", contactPerson: "", contactDetail: "" }); done(); } catch (e) { toast.error((e as Error).message); } }}>Add partner</Button>
      </div>
      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {partners.map((p) => (
          <li key={p.id} className={`flex items-center justify-between p-3 text-sm ${p.active ? "" : "opacity-50"}`}>
            <span><b>{p.name}</b> · {p.service_type} · {p.contact_person} {p.contact_detail}</span>
            <Button size="sm" variant="outline" onClick={async () => { await save({ data: { id: p.id, name: p.name, serviceType: p.service_type, contactPerson: p.contact_person ?? "", contactDetail: p.contact_detail ?? "", active: !p.active } }); done(); }}>{p.active ? "Deactivate" : "Reactivate"}</Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Settings() {
  const qc = useQueryClient();
  const save = useServerFn(saveSettings);
  const { data } = useSuspenseQuery(settingsQuery);
  const [high, setHigh] = useState(String(data.high));
  const [other, setOther] = useState(String(data.other));
  return (
    <div className="grid max-w-lg gap-3 rounded-xl border border-border bg-card p-6 sm:grid-cols-2">
      <div className="space-y-1"><Label>High priority (days)</Label><Input type="number" value={high} onChange={(e) => setHigh(e.target.value)} /></div>
      <div className="space-y-1"><Label>Low & medium (days)</Label><Input type="number" value={other} onChange={(e) => setOther(e.target.value)} /></div>
      <Button className="sm:col-span-2" onClick={async () => { try { await save({ data: { high: Number(high), other: Number(other) } }); qc.invalidateQueries({ queryKey: ["settings"] }); toast.success("Saved"); } catch (e) { toast.error((e as Error).message); } }}>Save limits</Button>
    </div>
  );
}
