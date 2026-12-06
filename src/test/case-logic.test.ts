import { describe, expect, it } from "vitest";
import { canAssignSocialWorker, canFullyManageCase, canMarkStudentGraduated, canReferToPartner, canSeePrivateStudentDetails } from "@/lib/case-logic";

describe("Full case management (edit and delete)", () => {
  const schoolId = "school-1";

  it("grants teachers and VP Academics of the school full access", () => {
    expect(canFullyManageCase({ role: "teacher", schoolId })).toBe(true);
    expect(canFullyManageCase({ role: "school_admin", schoolId })).toBe(true);
  });

  it("denies social workers, the programme admin and signed-out visitors", () => {
    expect(canFullyManageCase({ role: "social_worker", schoolId })).toBe(false);
    expect(canFullyManageCase({ role: "team_admin", schoolId: null })).toBe(false);
    expect(canFullyManageCase(null)).toBe(false);
  });
});

describe("Case workflow permissions", () => {
  it("allows only the programme team admin to assign social workers", () => {
    expect(canAssignSocialWorker("team_admin")).toBe(true);
    expect(canAssignSocialWorker("social_worker")).toBe(false);
    expect(canAssignSocialWorker("school_admin")).toBe(false);
    expect(canAssignSocialWorker("teacher")).toBe(false);
    expect(canAssignSocialWorker(null)).toBe(false);
  });

  it("allows social workers and the programme team admin to refer cases", () => {
    expect(canReferToPartner("social_worker")).toBe(true);
    expect(canReferToPartner("team_admin")).toBe(true);
    expect(canReferToPartner("school_admin")).toBe(false);
    expect(canReferToPartner("teacher")).toBe(false);
    expect(canReferToPartner(undefined)).toBe(false);
  });
});

describe("Student graduation permissions", () => {
  const schoolId = "school-1";

  it("allows teachers and VP Academics, but not social workers or programme admins", () => {
    expect(canMarkStudentGraduated({ role: "teacher", schoolId })).toBe(true);
    expect(canMarkStudentGraduated({ role: "school_admin", schoolId })).toBe(true);
    expect(canMarkStudentGraduated({ role: "social_worker", schoolId })).toBe(false);
    expect(canMarkStudentGraduated({ role: "team_admin", schoolId: null })).toBe(false);
    expect(canMarkStudentGraduated({ role: "teacher", schoolId: null })).toBe(false);
    expect(canMarkStudentGraduated(null)).toBe(false);
  });
});

describe("Private student details visibility", () => {
  const schoolId = "school-1";

  it("lets teachers and VP Academics of the school see the name", () => {
    expect(canSeePrivateStudentDetails({ role: "teacher", schoolId })).toBe(true);
    expect(canSeePrivateStudentDetails({ role: "school_admin", schoolId })).toBe(true);
  });

  it("lets the programme admin see names across schools", () => {
    expect(canSeePrivateStudentDetails({ role: "team_admin", schoolId: null })).toBe(true);
  });

  it("hides the name from social workers", () => {
    expect(canSeePrivateStudentDetails({ role: "social_worker", schoolId })).toBe(false);
  });

  it("hides the name from staff without a school and from signed-out visitors", () => {
    expect(canSeePrivateStudentDetails({ role: "teacher", schoolId: null })).toBe(false);
    expect(canSeePrivateStudentDetails(null)).toBe(false);
  });
});
