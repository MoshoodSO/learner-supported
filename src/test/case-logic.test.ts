import { describe, expect, it } from "vitest";
import { canFullyManageCase, canSeeStudentName } from "@/lib/case-logic";

describe("Student name visibility", () => {
  const schoolId = "school-1";

  it("lets teachers and VP Academics of the school see the name", () => {
    expect(canSeeStudentName({ role: "teacher", schoolId })).toBe(true);
    expect(canSeeStudentName({ role: "school_admin", schoolId })).toBe(true);
  });

  it("lets the programme admin see names across schools", () => {
    expect(canSeeStudentName({ role: "team_admin", schoolId: null })).toBe(true);
  });

  it("hides the name from social workers", () => {
    expect(canSeeStudentName({ role: "social_worker", schoolId })).toBe(false);
  });

  it("hides the name from staff without a school and from signed-out visitors", () => {
    expect(canSeeStudentName({ role: "teacher", schoolId: null })).toBe(false);
    expect(canSeeStudentName(null)).toBe(false);
  });
});
