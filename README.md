# Watchman — Every Learner Supported

**Watchman** is a privacy-conscious case-management platform for school dropout prevention. Teachers and school administrators identify early warning signs using student codes, social workers manage follow-up, and programme administrators coordinate case assignments and referrals to trusted partner organisations.

## Live Site
The website [link](https://learner-supported.vercel.app/)

## Screenshots
| Home Page      | Sign Up | Admin Page |
|-------------------------------------------------------|-------------------------------------------------------|-------------------------------------------------------|
| ![Homepage](https://github.com/MoshoodSO/learner-supported/blob/main/HomePage.png) | ![SignUp](https://github.com/MoshoodSO/learner-supported/blob/main/SignUp.png) | ![AdminPage](https://github.com/MoshoodSO/learner-supported/blob/main/adminPage.png)

## Key Features

- **Student case management** — Flag, search, prioritise, and track learner cases through identification, follow-up, referral, and resolution stages.
- **Privacy-first identification** — Use school-specific student codes instead of relying on exposed names; sensitive student details remain visible only to authorised staff.
- **Role-based workflows** — Support teachers, vice principals/school administrators, social workers, and programme team administrators with role-specific permissions.
- **Database-enforced security** — PostgreSQL triggers restrict case assignments, partner referrals, school-scoped case management, and graduation outcomes, preventing direct client updates from bypassing UI restrictions.
- **Follow-up timeline** — Record meetings, family contact, material support, counselling, referrals, and case notes.
- **Outcome tracking** — Resolve cases with dedicated outcomes such as back on track, handed over, closed, or graduated.
- **Overdue monitoring** — Surface inactive cases with configurable high-priority and general follow-up thresholds.
- **Programme administration** — Manage staff access codes, schools, partner organisations, and overdue settings.
- **Authentication** — Use staff access codes with Supabase Auth and protected server-side administrative operations.
- **Responsive interface** — Provide accessible, responsive screens built from Radix UI primitives and Tailwind CSS.

## Technology Stack

- [React 19](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/) — UI and application logic
- [TanStack Start](https://tanstack.com/start) — server-rendered React application framework
- [TanStack Router](https://tanstack.com/router) — file-based routing
- [TanStack Query](https://tanstack.com/query) — data loading, caching, and server-state management
- [Vite](https://vite.dev/) — development server and build tooling
- [Supabase](https://supabase.com/) — PostgreSQL, authentication, and database security
- [PostgreSQL](https://www.postgresql.org/) / PLpgSQL — database triggers and permission enforcement
- [Drizzle Kit](https://orm.drizzle.team/) — migration configuration and SQL migration history
- [Tailwind CSS 4](https://tailwindcss.com/) and [Radix UI](https://www.radix-ui.com/) — styling and accessible UI primitives
- [React Hook Form](https://react-hook-form.com/) and [Zod](https://zod.dev/) — forms and validation
- [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/) — unit and UI testing
- [Bun](https://bun.sh/) — recommended package manager and script runner

## Project Structure

```text
learner-supported/
 ├── src/
 |   ├── components/       Shared case components and Radix UI primitives
 |   ├── hooks/            Reusable React hooks
 |   ├── integrations/     Supabase browser/server clients and authentication middleware
 |   ├── lib/              Case permissions, workflow rules, sessions, and admin functions
 |   ├── routes/           TanStack file-based application routes
 |   ├── test/             Vitest tests and test setup
 |   ├── router.tsx        TanStack Router configuration
 |   └── server.ts         SSR error handling and server entry 
 ├── drizle/
 |   ├── migrations/       PostgreSQL schema and security migrations
 |   └── schema.ts         Generated schema placeholder  
 ├── supabase/
 |   └── config.toml       Supabase project configuration
 ├── public/               Static public assets
 ├── .env
 ├── .gitignore
 ├── .prettierignore
 ├── .prettierrc
 ├── AGENTS.md
 └── README.md
```

## Requirements

- [Bun](https://bun.sh/) 1.x or a compatible Node.js package manager
- A Supabase project or Lovable Cloud project with the Watchman schema applied
- Supabase project URL and publishable key
- A Supabase service-role key for protected server-side administrative operations
- PostgreSQL migrations from `drizzle/migrations/`

> **Security:** Never expose `SUPABASE_SERVICE_ROLE_KEY` to browser code or commit real secrets to source control.

## Installation

### 1. Clone the repository

```sh
git clone https://github.com/MoshoodSO/learner-supported.git
cd learner-supported
```

### 2. Install dependencies

Using Bun:

```sh
bun install
```

npm is also supported:

```sh
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY

SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY

# Optional: used by Drizzle migration tooling
LOVABLE_DB_MIGRATION_URL=YOUR_POSTGRES_CONNECTION_URL
```

The `VITE_SUPABASE_*` variables are used by the browser client. The server-side variables support authenticated and administrative operations. Obtain the values from the project settings of your Supabase or Lovable Cloud project.

### 4. Apply the database migrations

Connect the project to the intended Supabase/PostgreSQL database and apply every migration in `drizzle/migrations/` in numerical order. The migrations establish the application schema and PostgreSQL trigger protections for assignments, referrals, private student data, case deletion, and graduation outcomes.

If your workflow uses Drizzle migration tooling, ensure `LOVABLE_DB_MIGRATION_URL` points to the target database before running the appropriate migration command.

### 5. Start the development server

Using Bun:

```sh
bun run dev
```

Using npm:

```sh
npm run dev
```

Open the local URL shown in the terminal, usually `http://localhost:5173`.

### 6. Sign in

Visit `/login` and enter a staff access code supplied by a programme team administrator. Watchman derives the temporary authentication email from the access code and uses Supabase for the password-based sign-in session.

## Available Commands

| Command | Description |
| --- | --- |
| `bun run dev` | Start the Vite development server |
| `bun run build` | Create a production build |
| `bun run preview` | Preview the production build locally |
| `bun run test` | Run the Vitest suite once |
| `bun run test:watch` | Run tests in watch mode |
| `bun run lint` | Run ESLint |
| `bun run format` | Format the project with Prettier |

To use npm instead of Bun, replace `bun run` with `npm run`.

## Staff Workflow

1. A teacher or school administrator signs in and flags a student using the school's student code.
2. The dashboard presents priority, status, follow-up, and overdue information.
3. A programme team administrator assigns eligible social workers to cases.
4. Assigned social workers and team administrators record partner referrals and follow-up activity.
5. Teachers or vice principals at the student's school can manage that school's cases and mark eligible resolved cases as graduated.
6. Programme administrators manage staff access codes, schools, partner organisations, and overdue thresholds.

## Permissions

Watchman enforces permissions in both the interface and the database:

- Teachers and school/VP administrators may fully manage cases for their own school.
- Only programme team administrators may assign social workers.
- Social workers and programme team administrators may create referrals.
- Only teachers or school/VP administrators at the matching school may mark graduation.
- PostgreSQL triggers validate assignment, referral, and graduation changes even if a client bypasses the UI.

<!-- The shared workflow helpers are in `src/lib/case-logic.ts`, with tests in `src/test/case-logic.test.ts`. Database enforcement is implemented in `drizzle/migrations/0002_restrict_case_assignment_and_referrals.sql` and `drizzle/migrations/0004_secure_graduation_outcome.sql`. -->

## Testing

Run the test suite with:

```sh
bun run test
```

The test suite includes route-rendering checks and role/business-rule tests for assignment, referrals, graduation, full case management, and student-name visibility.

## Deployment

The Vite configuration uses Lovable's TanStack configuration, which includes the TanStack Start and Nitro plugins. The configured Nitro deployment target defaults to Cloudflare. Before deploying:

1. Apply all database migrations to the production database.
2. Configure authentication redirect and environment settings in Supabase or Lovable Cloud.
3. Add the required public and server environment variables to the deployment platform.
4. Build the application with `bun run build`.
5. Deploy the generated Nitro-compatible application according to the target platform's instructions.

> **Lovable projects:** Commits pushed to the connected branch sync to Lovable. Keep the connected branch in a working state and avoid rewriting already-published history.

## Contributing

Contributions are welcome. Before submitting a change:

1. Create a focused branch from the current default branch.
2. Keep sensitive case data and service-role credentials out of tests and commits.
3. Update shared role helpers and database migrations together when permissions change.
4. Run formatting, linting, tests, and a production build:

```sh
bun run format
bun run lint
bun run test
bun run build
```

## License

This project does not currently include a license file. Add one to the repository before using it in production or redistribution; until then, all rights remain with the project owner unless otherwise stated.

## 📫 Contact

For questions or suggestions, kindly reach out.

- Name: Shoyombo Moshood Olanrewaju
- GitHub: https://github.com/MoshoodSO
- LinkedIn: https://www.linkedin.com/in/shoyombo-moshood-582003126
- Personal site: https://moshoodso.vercel.app/
- Email: shoyombomoshood1@gmail.com
