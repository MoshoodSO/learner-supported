# Watchman — Every Learner Supported

Watchman is a privacy-conscious case-management platform for school dropout prevention. Teachers and school administrators flag early warning signs using student codes, social workers record follow-up, and programme administrators coordinate assignments and referrals to partner organisations.

## Key features

- **Student case tracking:** Create and search cases, record warning signs, set priority, and follow each case through flagged, follow-up, referred, and resolved stages.
- **Privacy-first records:** Cases use school-specific student codes. Student names are stored separately and shown only to authorised school staff and programme administrators.
- **Role-based workflows:** Teachers and school administrators can flag and manage their school's cases; programme team admins assign social workers; social workers and team admins can refer cases to partners.
- **Database-enforced permissions:** PostgreSQL trigger logic protects case assignments and referrals as well as the UI, so direct client writes cannot bypass those role restrictions.
- **Follow-up timeline:** Record meetings, family contact, support, counselling, and notes against a case.
- **Overdue monitoring and outcomes:** Dashboard metrics highlight idle cases, follow-up times, resolved outcomes, and attendance changes. Overdue thresholds are configurable.
- **Programme administration:** Team admins can manage staff access codes, schools, partner organisations, and overdue settings.
- **Authentication and server-side operations:** Supabase Auth powers staff sign-in; protected TanStack Start server functions handle administrative actions.

## Technology stack

- **TypeScript, React 19** — application language and UI.
- **TanStack Start and TanStack Router** — server-rendered app framework and file-based routing.
- **Vite** — development server and build tooling; the configured production adapter uses Nitro with Cloudflare as its default target.
- **Supabase** — PostgreSQL database, authentication, Row Level Security, and generated database types.
- **TanStack Query** — application data loading and cache management.
- **Tailwind CSS 4, Radix UI, and shadcn-style components** — styling and accessible interface primitives.
- **Vitest and Testing Library** — unit and UI-related tests.
- **Drizzle Kit** — PostgreSQL migration configuration and SQL migration history.

## Requirements

- [Bun](https://bun.sh/) (recommended; the repository includes `bun.lock` and `bunfig.toml`).
- A connected Supabase/Lovable Cloud project with the application's database schema and migrations applied.
- Supabase project URL and publishable key for the browser client. Server-side administrative functions also require the Supabase service-role key; keep it private and never expose it through a `VITE_` variable.

## Installation and local development

1. **Clone the repository and enter the project directory:**

   ```sh
   git clone https://github.com/MoshoodSO/learner-supported.git
   cd learner-supported
   ```

2. **Install dependencies:**

   ```sh
   bun install
   ```

   npm can also be used if preferred (`npm install`); use the matching package runner in the following commands.

3. **Configure environment variables.** Create a local `.env` file (or use the environment-file convention supported by your deployment platform) and set the values for your own Supabase project:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY

   # Server runtime variables
   SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
   ```

   The client requires `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; server-side auth and admin operations use `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`. Never commit real credentials or expose the service-role key in browser code. If generating or applying Drizzle migrations, configure `LOVABLE_DB_MIGRATION_URL` with a database connection string that has the required migration privileges.

4. **Prepare the database.** Connect the app to the intended Supabase project, ensure the schema and SQL migrations in `drizzle/migrations/` have been applied, and configure the required authentication and database policies. The project configuration at `supabase/config.toml` identifies the linked project; use your own project's credentials for local or deployment environments.

5. **Start the development server:**

   ```sh
   bun run dev
   ```

   Open the local URL printed by Vite in your terminal.

6. **Run checks or create a production build when needed:**

   ```sh
   bun run test
   bun run lint
   bun run build
   ```

   To run tests continuously while developing, use `bun run test:watch`. To serve a built app locally, run `bun run preview` after building.

## Usage

### Staff workflow

1. Sign in at `/login` with the access code provided by a programme team admin.
2. Teachers and school administrators can choose **Flag a student** to create a case using the student's school code, warning signs, and case details.
3. Staff with case access can open **Cases**, filter by status or overdue state, and open a case to review its timeline or log follow-up.
4. A programme team admin assigns a social worker. A social worker or team admin can record a partner referral; authorised staff can resolve the case with an outcome.
5. Programme team admins can use **Admin** to manage staff, schools, partners, and overdue thresholds.

### Development commands

```sh
# Start the local Vite development server
bun run dev

# Run the test suite once
bun run test

# Run ESLint
bun run lint

# Build the application
bun run build

# Preview the production build
bun run preview
```

The `src/lib/case-logic.ts` module contains shared, side-effect-free workflow helpers, including role checks and overdue calculation. For example, a sensitive concern is always treated as high priority:

```ts
import { effectivePriority, isOverdue } from "@/lib/case-logic";

const priority = effectivePriority("medium", true); // "high"
const overdue = isOverdue(
  "in_follow_up",
  priority,
  "2025-01-01T00:00:00.000Z",
  { high: 3, other: 7 },
  "2025-01-05T00:00:00.000Z",
); // true
```

Role permissions are also represented in shared helpers and tested in `src/test/case-logic.test.ts`. The database trigger in `drizzle/migrations/0002_restrict_case_assignment_and_referrals.sql` independently enforces the assignment and referral rules.

## Project structure

```text
src/
  components/       Shared case and interface components
  integrations/     Supabase browser/server clients and auth middleware
  lib/              Case rules, session data, and protected admin server functions
  routes/           File-based home, login, dashboard, cases, and admin pages
  test/             Vitest tests and test setup
drizzle/
  migrations/       PostgreSQL schema and permission migrations
supabase/           Supabase project configuration
```

## Testing

Run the test suite with:

```sh
bun run test
```

Tests run in Vitest with a jsdom environment. Current coverage includes app route matching and case permission/business rules.

<!-- ## License

No license is currently specified in this repository, and no `LICENSE` file is present. Unless the project owner adds a license, the code remains under the default copyright terms and is not licensed for redistribution or reuse. Add a `LICENSE` file with the license selected by the project owner before distributing or reusing this project.
-->
