import type { CaseOutcome, CasePriority, CaseStatus, UpdateAction } from "./case-logic";

export const WARNING_SIGNS: { value: string; label: string }[] = [
  { value: "absenteeism", label: "Absenteeism or lateness" },
  { value: "academic_decline", label: "Academic decline" },
  { value: "social_withdrawal", label: "Social withdrawal" },
  { value: "financial_hardship", label: "Financial hardship" },
  { value: "early_marriage", label: "Early marriage concern" },
  { value: "pregnancy_or_drug_use", label: "Pregnancy or drug use concern" },
  { value: "language_barrier", label: "Language barrier" },
  { value: "other", label: "Other" },
];

export function warningSignLabel(value: string): string {
  return WARNING_SIGNS.find((s) => s.value === value)?.label ?? value;
}

export const CLASSES = ["SS1", "SS2", "SS3"] as const;

export const GENDERS = ["Female", "Male"] as const;

export const PRIORITIES: { value: CasePriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export const STATUSES: { value: CaseStatus; label: string }[] = [
  { value: "flagged", label: "Flagged" },
  { value: "in_follow_up", label: "In follow-up" },
  { value: "referred", label: "Referred" },
  { value: "resolved", label: "Resolved" },
];

export function statusLabel(status: CaseStatus): string {
  return STATUSES.find((s) => s.value === status)?.label ?? status;
}

export const UPDATE_ACTIONS: { value: UpdateAction; label: string }[] = [
  { value: "student_meeting", label: "Student meeting" },
  { value: "family_contact", label: "Family contact" },
  { value: "teacher_meeting", label: "Teacher meeting" },
  { value: "material_support", label: "Material support" },
  { value: "in_school_counseling", label: "In-school counseling" },
  { value: "referral", label: "Referral" },
  { value: "note", label: "Note" },
];

export function updateActionLabel(action: UpdateAction): string {
  return UPDATE_ACTIONS.find((a) => a.value === action)?.label ?? action;
}

export const OUTCOMES: { value: CaseOutcome; label: string }[] = [
  { value: "graduated", label: "Graduated" },
  { value: "back_on_track", label: "Back on track" },
  { value: "referred_handed_over", label: "Referred and handed over" },
  { value: "closed", label: "Closed" },
];

export function outcomeLabel(outcome: CaseOutcome): string {
  return OUTCOMES.find((o) => o.value === outcome)?.label ?? outcome;
}

export const REFERRAL_SERVICES: { value: string; label: string }[] = [
  { value: "counseling", label: "Counseling" },
  { value: "legal", label: "Legal" },
  { value: "social_support", label: "Social support" },
  { value: "other", label: "Other" },
];

export const ROLE_LABELS: Record<string, string> = {
  teacher: "Teacher",
  school_admin: "VP Academics",
  social_worker: "Social worker",
  team_admin: "Team admin",
};

export const ATTENDANCE_PROMPT_BELOW = 85;
