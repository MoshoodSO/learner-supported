import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { codeToAuthEmail, type AppRole } from "./case-logic";

const ROLE_PREFIX: Record<AppRole, string> = {
  teacher: "TCH",
  school_admin: "VPA",
  social_worker: "SW",
  team_admin: "ADM",
};

function randomSuffix(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  for (const b of bytes) s += chars[b % chars.length];
  return s;
}

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];

async function createStaffUser(
  admin: Admin,
  input: { fullName: string; role: AppRole; schoolId: string | null; code?: string },
): Promise<{ id: string; code: string }> {
  const code = (input.code ?? `${ROLE_PREFIX[input.role]}-${randomSuffix()}`).toUpperCase();
  const { data, error } = await admin.auth.admin.createUser({
    email: codeToAuthEmail(code),
    password: code,
    email_confirm: true,
  });
  if (error || !data.user) throw new Error(error?.message ?? "Could not create user");
  const id = data.user.id;
  const p = await admin.from("profiles").insert({
    id,
    full_name: input.fullName,
    school_id: input.role === "team_admin" ? null : input.schoolId,
    access_code: code,
  });
  if (p.error) throw new Error(p.error.message);
  const r = await admin.from("user_roles").insert({ user_id: id, role: input.role });
  if (r.error) throw new Error(r.error.message);
  return { id, code };
}

async function assertTeamAdmin(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "team_admin" });
  if (!data) throw new Error("Only team admins can do this");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/**
 * One-time setup: creates demo staff and cases. Does nothing once any
 * profile exists, so it is safe to leave callable.
 */
export const bootstrapDemo = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
  const { count } = await admin.from("profiles").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) return { created: false };
  const { data: schools } = await admin.from("schools").select("id, school_number");
  const s = (n: string) => schools?.find((x) => x.school_number === n)?.id ?? null;

  await createStaffUser(admin, { fullName: "Programme Team Admin", role: "team_admin", schoolId: null, code: "ADM-DEMO1" });
  const t1 = await createStaffUser(admin, { fullName: "Mrs. Bisi Adeyemi", role: "teacher", schoolId: s("S01"), code: "TCH-DEMO1" });
  await createStaffUser(admin, { fullName: "Mr. Chinedu Eze", role: "school_admin", schoolId: s("S01"), code: "VPA-DEMO1" });
  const sw1 = await createStaffUser(admin, { fullName: "Ms. Halima Yusuf", role: "social_worker", schoolId: s("S01"), code: "SW-DEMO1" });
  const t2 = await createStaffUser(admin, { fullName: "Mr. Segun Afolabi", role: "teacher", schoolId: s("S02"), code: "TCH-DEMO2" });
  await createStaffUser(admin, { fullName: "Mrs. Ngozi Obi", role: "social_worker", schoolId: s("S02"), code: "SW-DEMO2" });

  const { data: partners } = await admin.from("partners").select("id").limit(1);
  const day = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
  const base = (o: Record<string, unknown>) => ({ case_number: "", ...o }) as any;
  await admin.from("cases").insert([
    base({ school_id: s("S01"), student_code: "S01-SS2-017", student_class: "SS2", gender: "Female", warning_signs: ["absenteeism", "financial_hardship"], description: "Missed 6 days this month; says she helps at the family shop.", priority: "medium", status: "in_follow_up", assigned_to: sw1.id, flagged_by: t1.id, created_by: t1.id, last_updated_by: sw1.id, attendance_before: 62, first_followup_at: day(8), created_at: day(10), updated_at: day(8) }),
    base({ school_id: s("S01"), student_code: "S01-SS1-004", student_class: "SS1", gender: "Female", warning_signs: ["early_marriage"], sensitive_concern: true, description: "Classmates mention a planned marriage after term.", priority: "high", status: "referred", assigned_to: sw1.id, flagged_by: t1.id, created_by: t1.id, last_updated_by: sw1.id, referral_service: "social_support", referral_partner_id: partners?.[0]?.id ?? null, date_referred: day(3), first_followup_at: day(5), created_at: day(6), updated_at: day(3) }),
    base({ school_id: s("S01"), student_code: "S01-SS3-022", student_class: "SS3", gender: "Male", warning_signs: ["academic_decline", "social_withdrawal"], description: "Grades dropped sharply, stays alone at break.", priority: "low", status: "resolved", outcome: "back_on_track", assigned_to: sw1.id, flagged_by: t1.id, created_by: t1.id, last_updated_by: sw1.id, attendance_before: 70, attendance_after: 91, first_followup_at: day(28), date_resolved: day(4), created_at: day(30), updated_at: day(4) }),
    base({ school_id: s("S01"), student_code: "S01-SS2-031", student_class: "SS2", gender: "Female", warning_signs: ["absenteeism"], description: "Late almost every day for two weeks.", priority: "high", status: "flagged", flagged_by: t1.id, created_by: t1.id, last_updated_by: t1.id, attendance_before: 74, created_at: day(5), updated_at: day(5) }),
    base({ school_id: s("S02"), student_code: "S02-SS1-009", student_class: "SS1", gender: "Female", warning_signs: ["language_barrier", "academic_decline"], description: "Struggling to follow lessons in English.", priority: "medium", status: "flagged", flagged_by: t2.id, created_by: t2.id, last_updated_by: t2.id, created_at: day(2), updated_at: day(2) }),
  ]);
  return { created: true };
});

export const createStaff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { fullName: string; role: AppRole; schoolId: string | null }) => {
    if (!d.fullName?.trim()) throw new Error("Name is required");
    if (d.role !== "team_admin" && !d.schoolId) throw new Error("Choose a school");
    return d;
  })
  .handler(async ({ data, context }) => {
    const admin = await assertTeamAdmin(context);
    return createStaffUser(admin, { ...data, fullName: data.fullName.trim() });
  });

export const setStaffActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { userId: string; active: boolean }) => d)
  .handler(async ({ data, context }) => {
    const admin = await assertTeamAdmin(context);
    if (data.userId === context.userId) throw new Error("You cannot deactivate yourself");
    await admin.from("profiles").update({ active: data.active }).eq("id", data.userId);
    await admin.auth.admin.updateUserById(data.userId, { ban_duration: data.active ? "none" : "876000h" });
    return { ok: true };
  });

export const listStaff = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await assertTeamAdmin(context);
    const { data: profiles, error: profilesError } = await admin.from("profiles").select("*").order("created_at");
    if (profilesError) throw new Error(`Could not load staff contacts: ${profilesError.message}`);
    const { data: roles, error: rolesError } = await admin.from("user_roles").select("user_id, role");
    if (rolesError) throw new Error(`Could not load staff roles: ${rolesError.message}`);
    return (profiles ?? []).map((p) => ({ ...p, role: roles?.find((r) => r.user_id === p.id)?.role ?? null }));
  });

export const createSchool = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { name: string; schoolNumber: string }) => {
    if (!d.name?.trim()) throw new Error("Name is required");
    if (!/^S\d{2}$/i.test(d.schoolNumber?.trim() ?? "")) throw new Error("School number looks like S04");
    return d;
  })
  .handler(async ({ data, context }) => {
    const admin = await assertTeamAdmin(context);
    const { error } = await admin.from("schools").insert({ name: data.name.trim(), school_number: data.schoolNumber.trim().toUpperCase() });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const savePartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id?: string; name: string; serviceType: string; contactPerson?: string; contactDetail?: string; active?: boolean }) => {
    if (!d.name?.trim()) throw new Error("Name is required");
    return d;
  })
  .handler(async ({ data, context }) => {
    const admin = await assertTeamAdmin(context);
    const row = { name: data.name.trim(), service_type: data.serviceType, contact_person: data.contactPerson ?? null, contact_detail: data.contactDetail ?? null, active: data.active ?? true };
    const { error } = data.id ? await admin.from("partners").update(row).eq("id", data.id) : await admin.from("partners").insert(row);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const saveSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { high: number; other: number }) => {
    if (!(d.high >= 1 && d.other >= 1)) throw new Error("Limits must be at least 1 day");
    return d;
  })
  .handler(async ({ data, context }) => {
    const admin = await assertTeamAdmin(context);
    await admin.from("settings").update({ overdue_days_high: data.high, overdue_days_other: data.other, updated_at: new Date().toISOString() }).eq("id", 1);
    return { ok: true };
  });
