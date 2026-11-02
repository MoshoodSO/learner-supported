import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, KeyRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { codeToAuthEmail } from "@/lib/case-logic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Staff login — Watchman" },
      { name: "description", content: "Sign in to Watchman with your personal access code." },
      { property: "og:title", content: "Staff login — Watchman" },
      { property: "og:description", content: "Sign in to Watchman with your personal access code." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!c) return setError("Enter your access code.");
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: codeToAuthEmail(c), password: c });
    setBusy(false);
    if (error) return setError("That access code was not recognised or has been deactivated.");
    qc.clear();
    navigate({ to: "/dashboard", replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <span className="heading-display text-xl text-foreground">Watchman</span>
          </Link>
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">Back to home</Link>
        </div>
      </header>
      <div className="grid flex-1 md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-primary p-12 text-primary-foreground md:flex">
          <div className="flex items-center gap-2"><ShieldCheck className="h-7 w-7" /><span className="heading-display text-2xl">Watchman</span></div>
          <div>
            <h1 className="heading-display text-5xl leading-tight">Every flag is a student we can still reach.</h1>
            <p className="mt-4 opacity-90">Teachers, social workers and partners — working on one shared case list.</p>
          </div>
          <p className="text-sm opacity-75">Dropout prevention pilot</p>
        </div>
        <div className="flex items-center justify-center px-6 py-12">
          <form onSubmit={submit} className="w-full max-w-sm space-y-6">
            <div>
              <h2 className="heading-display text-3xl text-foreground">Login portal</h2>
              <p className="mt-2 text-sm text-muted-foreground">Enter the access code given to you by the programme team.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="code">Access code</Label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="code" type="password" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. TCH-AB12C" className="pl-9 uppercase" autoComplete="current-password" />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
            <p className="text-center text-xs text-muted-foreground">Lost your code? Ask your programme team admin.</p>
          </form>
        </div>
      </div>
    </div>
  );
}
