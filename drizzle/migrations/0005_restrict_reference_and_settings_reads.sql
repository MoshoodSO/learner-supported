DROP POLICY IF EXISTS "settings readable" ON public.settings;
CREATE POLICY "settings readable"
ON public.settings
FOR SELECT
TO authenticated
USING (id = 1);

DROP POLICY IF EXISTS "schools readable" ON public.schools;
CREATE POLICY "schools readable"
ON public.schools
FOR SELECT
TO authenticated
USING (
  (id = (SELECT public.my_school()) AND (
    (SELECT public.has_role((SELECT auth.uid()), 'teacher'::public.app_role))
    OR (SELECT public.has_role((SELECT auth.uid()), 'school_admin'::public.app_role))
    OR (SELECT public.has_role((SELECT auth.uid()), 'social_worker'::public.app_role))
  ))
  OR (SELECT public.has_role((SELECT auth.uid()), 'team_admin'::public.app_role))
);

DROP POLICY IF EXISTS "partners readable" ON public.partners;
CREATE POLICY "partners readable"
ON public.partners
FOR SELECT
TO authenticated
USING (
  (SELECT public.has_role((SELECT auth.uid()), 'social_worker'::public.app_role))
  OR (SELECT public.has_role((SELECT auth.uid()), 'team_admin'::public.app_role))
);