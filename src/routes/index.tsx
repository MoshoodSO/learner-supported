import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ClipboardList, HeartHandshake, LineChart, ShieldCheck, UserSearch } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Watchman — Keeping every student in school" },
      { name: "description", content: "Teachers flag early dropout warning signs, social workers follow up, and serious cases reach trusted partners." },
      { property: "og:title", content: "Watchman — Keeping every student in school" },
      { property: "og:description", content: "A simple case-management platform for dropout prevention in secondary schools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const STEPS = [
  { icon: UserSearch, title: "Teachers flag", text: "Log warning signs in under two minutes using a student code — no names stored." },
  { icon: ClipboardList, title: "Social workers follow up", text: "Every case is assigned, tracked and logged until it is resolved." },
  { icon: HeartHandshake, title: "Partners step in", text: "Serious cases are referred to counselors, legal aid and NGOs." },
  { icon: LineChart, title: "The team sees impact", text: "A few clear numbers show whether the approach is working." },
];

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-primary" />
          <span className="heading-display text-2xl text-foreground">Watchman</span>
        </div>
        <Button asChild><Link to="/login">Staff login</Link></Button>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 md:pt-20">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Dropout prevention pilot</p>
        <h1 className="heading-display mt-4 max-w-3xl text-5xl leading-tight text-foreground md:text-6xl">
          Notice early. Follow up quickly. Keep every student in school.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          Watchman connects teachers, social workers and partner organisations around the students who need support most.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" asChild><Link to="/login">Go to the login portal</Link></Button>
          <Button size="lg" variant="outline" asChild><a href="#how">How it works</a></Button>
        </div>
      </section>

      <section id="how" className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="rounded-xl border border-border bg-background p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary"><s.icon className="h-5 w-5" /></span>
                <span className="text-sm text-muted-foreground">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-2xl bg-primary p-10 text-primary-foreground">
          <h2 className="heading-display text-3xl">Privacy first</h2>
          <p className="mt-3 max-w-2xl opacity-90">Students are identified only by a school code. Sensitive concerns are automatically marked high priority and visible only to staff at that school.</p>
        </div>
      </section>

      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">© {new Date().getFullYear()} Watchman pilot programme</footer>
    </div>
  );
}
