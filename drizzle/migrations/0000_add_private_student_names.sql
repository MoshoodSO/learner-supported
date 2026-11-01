create table public.case_student_names (
  case_id uuid primary key references public.cases(id) on delete cascade,
  school_id uuid not null references public.schools(id),
  full_name text not null,
  created_at timestamptz not null default now()
);

grant select, insert, update on public.case_student_names to authenticated;
grant all on public.case_student_names to service_role;

alter table public.case_student_names enable row level security;

create policy "teachers and VP of the school can read names"
  on public.case_student_names
  for select
  to authenticated
  using (
    public.has_role(auth.uid(), 'team_admin')
    or (
      (public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'school_admin'))
      and school_id = public.my_school()
    )
  );

create policy "teachers and VP of the school can record names"
  on public.case_student_names
  for insert
  to authenticated
  with check (
    (public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'school_admin'))
    and school_id = public.my_school()
  );

create policy "teachers and VP of the school can correct names"
  on public.case_student_names
  for update
  to authenticated
  using (
    (public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'school_admin'))
    and school_id = public.my_school()
  )
  with check (
    (public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'school_admin'))
    and school_id = public.my_school()
  );