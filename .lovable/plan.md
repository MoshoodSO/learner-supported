# Graduation action for student cases

## What will change
- Add a distinct “Graduated” case outcome.
- Show a confirmable graduation action to teachers and VP Academics on their school's open cases.
- Mark the case resolved with its graduation outcome and date, then refresh the case view.
- Keep existing student-name privacy and case assignment/referral permissions unchanged.
- Add role-rule tests and verify the database enforcement and preview flow.

## Technical details
- Add the outcome value additively to the existing case outcome enum.
- Extend the existing cases trigger to permit graduation only for the student's own-school teacher or VP Academics, and require the case to be resolved.
- Reuse the current case outcome and resolution date fields; do not create a student-name field or table.
