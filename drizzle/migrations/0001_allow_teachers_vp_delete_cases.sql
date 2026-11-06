-- Teachers and VP Academics may delete cases for their own school.
-- Children (private student name, follow-up updates) are removed with the case
-- through the security-definer function below, since the Data API has no
-- delete path on those tables.
-- only teachers and VP academics can edit

DROP POLICY IF EXISTS "teachers and VP of the school can delete cases" ON public.cases;
CREATE POLICY "teachers and VP of the school can delete cases"
  ON public.cases FOR DELETE TO authenticated
  USING ((has_role(auth.uid(), 'teacher'::app_role) OR has_role(auth.uid(), 'school_admin'::app_role)) AND (my_school() IS NOT NULL) AND (school_id = my_school()));

GRANT DELETE ON public.cases TO authenticated;

CREATE OR REPLACE FUNCTION public.delete_case(p_case_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  c_school uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Sign in required';
  END IF;
  IF NOT (has_role(auth.uid(), 'teacher'::app_role) OR has_role(auth.uid(), 'school_admin'::app_role)) THEN
    RAISE EXCEPTION 'Only teachers and VP Academics can delete cases';
  END IF;
  SELECT school_id INTO c_school FROM public.cases WHERE id = p_case_id;
  IF c_school IS NULL THEN
    RAISE EXCEPTION 'Case not found';
  END IF;
  IF c_school <> my_school() THEN
    RAISE EXCEPTION 'You can only delete cases for your own school';
  END IF;
  DELETE FROM public.case_student_names WHERE case_id = p_case_id;
  DELETE FROM public.case_updates WHERE case_id = p_case_id;
  DELETE FROM public.cases WHERE id = p_case_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.delete_case(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.delete_case(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_case(uuid) TO service_role;
