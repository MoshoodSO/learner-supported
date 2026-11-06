CREATE OR REPLACE FUNCTION public.guard_case_assignment_referral_permissions()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.assigned_to IS NOT NULL THEN
      IF NOT public.has_role(auth.uid(), 'team_admin'::public.app_role) THEN
        RAISE EXCEPTION 'Only the programme team admin can assign social workers to cases';
      END IF;
      IF NOT public.has_role(NEW.assigned_to, 'social_worker'::public.app_role) THEN
        RAISE EXCEPTION 'Cases can only be assigned to active social workers';
      END IF;
    END IF;

    IF (NEW.referral_service IS NOT NULL OR NEW.referral_partner_id IS NOT NULL OR NEW.date_referred IS NOT NULL OR NEW.referral_notes IS NOT NULL OR NEW.status = 'referred'::public.case_status)
      AND NOT (public.has_role(auth.uid(), 'social_worker'::public.app_role) OR public.has_role(auth.uid(), 'team_admin'::public.app_role)) THEN
      RAISE EXCEPTION 'Only social workers and the programme team admin can refer cases to partners';
    END IF;
  ELSE
    IF NEW.assigned_to IS DISTINCT FROM OLD.assigned_to THEN
      IF NOT public.has_role(auth.uid(), 'team_admin'::public.app_role) THEN
        RAISE EXCEPTION 'Only the programme team admin can assign social workers to cases';
      END IF;
      IF NEW.assigned_to IS NOT NULL AND NOT public.has_role(NEW.assigned_to, 'social_worker'::public.app_role) THEN
        RAISE EXCEPTION 'Cases can only be assigned to social workers';
      END IF;
    END IF;

    IF (NEW.referral_service IS DISTINCT FROM OLD.referral_service
        OR NEW.referral_partner_id IS DISTINCT FROM OLD.referral_partner_id
        OR NEW.date_referred IS DISTINCT FROM OLD.date_referred
        OR NEW.referral_notes IS DISTINCT FROM OLD.referral_notes
        OR (NEW.status = 'referred'::public.case_status AND NEW.status IS DISTINCT FROM OLD.status))
      AND NOT (public.has_role(auth.uid(), 'social_worker'::public.app_role) OR public.has_role(auth.uid(), 'team_admin'::public.app_role)) THEN
      RAISE EXCEPTION 'Only social workers and the programme team admin can refer cases to partners';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_case_assignment_referral_permissions ON public.cases;
CREATE TRIGGER trg_guard_case_assignment_referral_permissions
  BEFORE INSERT OR UPDATE ON public.cases
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_case_assignment_referral_permissions();