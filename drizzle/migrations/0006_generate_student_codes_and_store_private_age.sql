ALTER TABLE public.case_student_names
  ADD COLUMN age integer;

CREATE TABLE public.student_code_counters (
  school_id uuid NOT NULL REFERENCES public.schools(id),
  student_class text NOT NULL,
  last_serial bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (school_id, student_class)
);
GRANT ALL ON public.student_code_counters TO service_role;
ALTER TABLE public.student_code_counters ENABLE ROW LEVEL SECURITY;

WITH existing_codes AS (
  SELECT
    c.school_id,
    c.student_class,
    substring(
      c.student_code
      FROM length(s.school_number || '-' || c.student_class || '-') + 1
    )::bigint AS serial
  FROM public.cases AS c
  JOIN public.schools AS s ON s.id = c.school_id
  WHERE left(c.student_code, length(s.school_number || '-' || c.student_class || '-'))
      = s.school_number || '-' || c.student_class || '-'
    AND substring(
      c.student_code
      FROM length(s.school_number || '-' || c.student_class || '-') + 1
    ) ~ '^[0-9]+$'
)
INSERT INTO public.student_code_counters (school_id, student_class, last_serial)
SELECT school_id, student_class, max(serial)
FROM existing_codes
GROUP BY school_id, student_class
ON CONFLICT (school_id, student_class) DO UPDATE
SET last_serial = GREATEST(student_code_counters.last_serial, EXCLUDED.last_serial);

CREATE OR REPLACE FUNCTION public.generate_student_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_school_number text;
  v_serial bigint;
BEGIN
  SELECT s.school_number
  INTO v_school_number
  FROM public.schools AS s
  WHERE s.id = NEW.school_id;

  IF v_school_number IS NULL THEN
    RAISE EXCEPTION 'A valid school is required to generate a student code';
  END IF;

  INSERT INTO public.student_code_counters AS counters (school_id, student_class, last_serial)
  VALUES (NEW.school_id, NEW.student_class, 1)
  ON CONFLICT (school_id, student_class) DO UPDATE
  SET last_serial = counters.last_serial + 1
  RETURNING last_serial INTO v_serial;

  NEW.student_code := v_school_number || '-' || NEW.student_class || '-' || lpad(v_serial::text, 3, '0');
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.generate_student_code() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.generate_student_code() TO service_role;

CREATE TRIGGER trg_generate_student_code
BEFORE INSERT ON public.cases
FOR EACH ROW
EXECUTE FUNCTION public.generate_student_code();