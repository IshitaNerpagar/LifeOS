# LifeOS — Personal Productivity Dashboard

**LifeOS** (*"Your life, organized intelligently."*) is a colorful, modern personal productivity web application built with **React**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Recharts**, **Lucide React**, browser **`localStorage`**, and optional **Supabase** cloud authentication/database sync.

---

## Key Features

- **Productivity Dashboard:** Live task completion overview cards, interactive today's task checklist, live habit check-ins, upcoming calendar events, Recharts 7-day productivity summary, dynamic notifications, and quick links to every module.
- **Task Manager (`My Tasks`):** Full Create, Read, Update, Delete (CRUD) with priorities (`High`, `Medium`, `Low`), categories (`Study`, `Personal`, `Work`, `Other`), due dates, optional times, estimated durations (`15–90 min`), search, status/priority/category filters, sorting, and live statistics (Total, Completed, Pending, Overdue).
- **Habit Tracker (`Habits`):** Date-based daily check-ins (`YYYY-MM-DD`), undo support, automatic **Current Streak**, **Longest Streak**, and **Total Days** calculations across month/year boundaries, navigable 7-day weekly overview with locked future dates, and full habit CRUD.
- **Calendar & Deadlines (`Calendar`):** Month, Week, and Day views with `Prev` / `Today` / `Next` navigation, integrated Task deadlines (syncing directly with `TaskContext`), Habit completion indicators, and independent Calendar Event CRUD.
- **Analytics & Productivity Insights (`Analytics`):** Five responsive Recharts visualizations (7-day task completion, 4-week productivity score, habit completion trend, tasks by priority, completed vs. pending split), date range filters (`Last 7 days`, `Last 30 days`, `Last 90 days`, `All time`), ranked habit consistency, upcoming deadlines, and rule-based `"Your Insights"`.
- **AI Daily Planner (`AI Planner`):** Schedules real pending tasks and incomplete habits into non-overlapping time blocks around existing calendar events, with adjustable availability, one-click completion, **Add to Calendar** (duplicate-safe), a `$0` built-in **Smart Fallback Planner**, and optional server-side AI Edge Function support.
- **Local Persistence & Supabase Cloud Sync (`Settings`):** Automatic `localStorage` persistence out of the box, plus optional Supabase email/password authentication, Row Level Security (RLS), and safe first-login local-to-cloud migration.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8
- **Styling & Icons:** Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Charts:** Recharts v3
- **Persistence & Backend (Optional):** Browser `localStorage`, Supabase (`@supabase/supabase-js`)

---

## Getting Started Locally

### 1. Prerequisites

- **Node.js LTS** (v20 or v22+ recommended) and `npm`

### 2. Install Dependencies

```bash
npm install
```

### 3. Run the Development Server

LifeOS works immediately in **Local Mode** (`localStorage` + Smart Fallback Planner) without any `.env` file:

```bash
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`) in your browser.

### 4. Useful Scripts

```bash
npm run lint      # Run Oxlint checks
npm run build     # Type-check with TypeScript and build production bundle into dist/
npm run preview   # Preview the production build locally
```

---

## Environment Variables

To enable Supabase authentication and cloud sync, copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Configure the following public variables in `.env` (`.env` and `.env.*` are ignored by Git):

| Variable | Required | Description |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | For Cloud Sync | Your Supabase Project URL (`https://<project-ref>.supabase.co`). |
| `VITE_SUPABASE_ANON_KEY` | For Cloud Sync | Your Supabase public `anon` key. |
| `VITE_AI_PLANNER_ENDPOINT` | Optional | URL of a deployed server-side AI Edge Function. Leave blank to use the free Smart Fallback Planner. |

> **Security Warning:** Never put a Supabase `service_role` key or any AI provider secret API key inside `.env` `VITE_` variables. Browser code can read all `VITE_` variables.

---

## Supabase Database & Auth Setup

1. Create a free project at [supabase.com](https://supabase.com/).
2. Copy **Project URL** and **anon public key** from **Project Settings → API** into `.env`.
3. Open **SQL Editor → New Query** in the Supabase Dashboard, paste the contents of [001_lifeos_schema.sql](supabase/migrations/001_lifeos_schema.sql), and click **Run**.
   - This creates `profiles`, `tasks`, `habits`, `habit_completions`, and `calendar_events`, indexes, signup profile trigger, duplicate-prevention constraints, and Row Level Security (`auth.uid() = user_id`) policies.
4. Under **Authentication → Providers → Email**, ensure Email authentication is enabled.
5. Under **Authentication → URL Configuration**, add `http://localhost:5173` to **Site URL** and **Redirect URLs**.

For detailed instructions (including optional Edge Function AI deployment), see [SUPABASE_SETUP.md](SUPABASE_SETUP.md).

---

## Optional AI Edge Function Setup

A template Edge Function is provided at `supabase/functions/ai-daily-planner/index.ts`.

1. Store your AI provider key strictly as a server secret:
   ```bash
   supabase secrets set AI_API_KEY=your_secret_api_key
   ```
2. Complete the provider call inside `supabase/functions/ai-daily-planner/index.ts` and deploy:
   ```bash
   supabase functions deploy ai-daily-planner
   ```
3. Set `VITE_AI_PLANNER_ENDPOINT` to the deployed Edge Function URL.

---

## Deploying to Vercel

This repository includes `vercel.json` with an SPA rewrite rule so client routes and auth redirects resolve to `index.html`.

1. Push your project to GitHub, GitLab, or Bitbucket (ensure `.env` is **not** committed).
2. Import the repository in [vercel.com](https://vercel.com/) → **Add New Project**.
3. Confirm the build settings (Vercel detects Vite automatically):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add your **Production Environment Variables** in Vercel (**Project Settings → Environment Variables**):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_AI_PLANNER_ENDPOINT` *(optional)*
5. Deploy the project and copy your live Vercel URL (e.g. `https://your-lifeos-app.vercel.app`).
6. **Update Supabase Redirect URLs:** In Supabase Dashboard → **Authentication → URL Configuration**, update **Site URL** to your production Vercel URL and add `https://your-lifeos-app.vercel.app/**` to **Redirect URLs** so email verification links redirect cleanly to your live site.
