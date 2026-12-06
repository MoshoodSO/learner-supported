/**
 * Pure case rules shared by the server, the UI and the tests.
 * No side effects, no browser or server-only APIs.
 */

export type CaseStatus = "flagged" | "in_follow_up" | "referred" | "resolved";
export type CasePriority = "low" | "medium" | "high";
export type CaseOutcome = "back_on_track" | "referred_handed_over" | "closed" | "graduated";
export type UpdateAction =
  | "student_meeting"
  | "family_contact"
  | "teacher_meeting"
  | "material_support"
  | "in_school_counseling"
  | "referral"
  | "note";

export type AppRole = "teacher" | "school_admin" | "social_worker" | "team_admin";

/**
 * Private student details are visible only to teachers and VP Academics of the
 * student's school, plus the programme team admin. Everyone else — including
 * social workers and other schools — works with the case/student code only.
 */
export function canSeePrivateStudentDetails(
  me: { role: AppRole; schoolId: string | null } | null | undefined,
): boolean {
  if (!me) return false;
  if (me.role === "team_admin") return true;
  return (me.role === "teacher" || me.role === "school_admin") && me.schoolId != null;
}

/**
 * Teachers and VP Academics have full control over cases for their school:
 * create, edit and delete. Everyone else keeps their narrower rights.
 */
export function canFullyManageCase(
  me: { role: AppRole; schoolId: string | null } | null | undefined,
): boolean {
  if (!me) return false;
  return (me.role === "teacher" || me.role === "school_admin") && me.schoolId != null;
}

/** Only a teacher or VP Academics at the student's school may mark graduation. */
export function canMarkStudentGraduated(
  me: { role: AppRole; schoolId: string | null } | null | undefined,
): boolean {
  return canFullyManageCase(me);
}

/** Only the programme team admin may assign a social worker to a case. */
export function canAssignSocialWorker(role: AppRole | null | undefined): boolean {
  return role === "team_admin";
}

/** Social workers and the programme team admin may refer a case to a partner. */
export function canReferToPartner(role: AppRole | null | undefined): boolean {
  return role === "social_worker" || role === "team_admin";
}

/** The code is the credential: sign-in email is derived, never looked up. */
export function codeToAuthEmail(code: string): string {
  return `${code.trim().toLowerCase()}@watchman.local`;
}

/** Returns an error message for a badly formatted student code, else null. */
export function studentCodeFormatError(code: string): string | null {
  if (!/^[Ss]\d{2}-[Ss][Ss][1-3]-\d{3}$/.test(code.trim())) {
    return "Use the format S01-SS2-017 (school number, class, register number).";
  }
  return null;
}

/** Full validation: format plus the school-number prefix must match the school. */
export function studentCodeError(code: string, schoolNumber: string): string | null {
  const formatError = studentCodeFormatError(code);
  if (formatError) return formatError;
  const prefix = code.trim().slice(0, 3).toUpperCase();
  if (prefix !== schoolNumber.toUpperCase()) {
    return `The first part of the code must be ${schoolNumber.toUpperCase()} for this school.`;
  }
  return null;
}

/** A sensitive concern always escalates the priority to high. */
export function effectivePriority(priority: CasePriority, sensitiveConcern: boolean): CasePriority {
  if (sensitiveConcern) return "high";
  return priority;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Days elapsed between two ISO timestamps, counting from day boundaries. */
export function daysSince(iso: string, nowIso: string = new Date().toISOString()): number {
  return Math.max(0, Math.floor((new Date(nowIso).getTime() - new Date(iso).getTime()) / DAY_MS));
}

export interface OverdueLimits {
  high: number;
  other: number;
}

/**
 * Overdue rule from the brief: a non-resolved case with no recorded activity
 * for 3 days (high priority) or 7 days (low and medium priority).
 */
export function isOverdue(
  status: CaseStatus,
  priority: CasePriority,
  lastActivityIso: string,
  limits: OverdueLimits,
  nowIso: string = new Date().toISOString(),
): boolean {
  if (status === "resolved") return false;
  const idle = daysSince(lastActivityIso, nowIso);
  const limit = priority === "high" ? limits.high : limits.other;
  return idle > limit;
}

/** Days from flag to first follow-up, or null when not yet followed up. */
export function daysToFirstFollowup(createdAtIso: string, firstFollowupIso: string): number {
  return Math.max(
    0,
    Math.round(
      (new Date(firstFollowupIso).getTime() - new Date(createdAtIso).getTime()) / DAY_MS,
    ),
  );
}
