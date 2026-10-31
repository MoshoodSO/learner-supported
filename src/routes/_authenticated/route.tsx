import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ShieldCheck, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { meQuery } from "@/lib/session";
import { ROLE_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/login" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(meQuery),
  component: Shell,
});

function Shell() {
  const { data: me } = useSuspenseQuery(meQuery);
  const qc = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  }

  if (!me) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <div>
          <p className="text-foreground">Your account is not set up or has been deactivated.</p>
          <Button className="mt-4" onClick={signOut}>Back to login</Button>
        </div>
      </div>
    );
  }

  const links = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/cases", label: "Cases" },
    ...(me.role === "teacher" || me.role === "school_admin" ? [{ to: "/cases/new", label: "Flag a student" }] : []),
    ...(me.role === "team_admin" ? [{ to: "/admin", label: "Admin" }] : []),
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <Link to="/dashboard" className="flex items-center gap-2"><ShieldCheck className="h-6 w-6 text-primary" /><span className="heading-display text-xl">Watchman</span></Link>
          <nav className="flex flex-1 flex-wrap gap-1">
            {links.map((l) => (
              <Link key={l.to} to={l.to} activeOptions={{ exact: true }} className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-secondary" activeProps={{ className: "bg-secondary text-foreground font-medium" }}>{l.label}</Link>
            ))}
          </nav>
          <div className="text-right text-sm">
            <div className="font-medium text-foreground">{me.fullName}</div>
            <div className="text-xs text-muted-foreground">{ROLE_LABELS[me.role]}{me.schoolName ? ` · ${me.schoolName}` : ""}</div>
          </div>
          <Button variant="ghost" size="icon" onClick={signOut} aria-label="Sign out"><LogOut className="h-4 w-4" /></Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8"><Outlet /></main>
    </div>
  );
}
