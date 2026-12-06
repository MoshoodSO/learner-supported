import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { AppRole } from "./case-logic";

export interface Me {
  id: string;
  fullName: string;
  role: AppRole;
  schoolId: string | null;
  schoolName: string | null;
  schoolNumber: string | null;
}

export const meQuery = queryOptions({
  queryKey: ["me"],
  queryFn: async (): Promise<Me | null> => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return null;
    const { data: p } = await supabase.from("profiles").select("*").eq("id", u.user.id).maybeSingle();
    const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
    if (!p || !r?.length) return null;
    let school: { name: string; school_number: string } | null = null;
    if (p.school_id) {
      const { data } = await supabase.from("schools").select("name, school_number").eq("id", p.school_id).maybeSingle();
      school = data;
    }
    return {
      id: p.id,
      fullName: p.full_name,
      role: r[0]!.role,
      schoolId: p.school_id,
      schoolName: school?.name ?? null,
      schoolNumber: school?.school_number ?? null,
    };
  },
});

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async () => {
    const { data } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
    return { high: data?.overdue_days_high ?? 3, other: data?.overdue_days_other ?? 7 };
  },
});

export const schoolsQuery = queryOptions({
  queryKey: ["schools"],
  queryFn: async () => (await supabase.from("schools").select("*").order("school_number")).data ?? [],
});

export const partnersQuery = queryOptions({
  queryKey: ["partners"],
  queryFn: async () => (await supabase.from("partners").select("*").order("name")).data ?? [],
});

export const casesQuery = queryOptions({
  queryKey: ["cases"],
  queryFn: async () => {
    const { data, error } = await supabase.from("cases").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
});

export const staffNamesQuery = (ids: string[]) =>
  queryOptions({
    queryKey: ["names", [...ids].sort()],
    queryFn: async () => {
      if (!ids.length) return {} as Record<string, string>;
      const { data } = await supabase.rpc("profile_basics", { _ids: ids });
      return Object.fromEntries((data ?? []).map((p) => [p.id, p.full_name])) as Record<string, string>;
    },
  });

export interface PrivateStudentDetails {
  fullName: string;
  age: number | null;
}

/** Private student details; the database only returns rows this user may see. */
export const studentDetailsQuery = queryOptions({
  queryKey: ["student-details"],
  queryFn: async () => {
    const { data } = await supabase.from("case_student_names").select("case_id, full_name, age");
    return Object.fromEntries((data ?? []).map((n) => [n.case_id, { fullName: n.full_name, age: n.age }])) as Record<string, PrivateStudentDetails>;
  },
});
