# LifeOS Backend, Auth & AI Setup Guide

LifeOS runs out of the box in **Local Mode** (`localStorage` + rule-based Smart Fallback Planner) when no backend keys are set. Follow these steps whenever you are ready to enable **Supabase Authentication**, **Cloud Database Sync**, and optional **AI Daily Planning**.

---

## 1. Environment Variables

Copy `.env.example` to `.env` in the project root (`.env` is already ignored by Git):

```bash
cp .env.example .env
```

Fill in the public Supabase keys from **Supabase Dashboard → Project Settings → API**:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

# Optional: deployed Supabase Edge Function URL for AI planning
VITE_AI_PLANNER_ENDPOINT=
```

> **Security Rule:** Never place a `service_role` key or AI secret API key inside any `VITE_` variable—everything prefixed with `VITE_` is bundled into browser JavaScript.

---

## 2. Create Tables & Row Level Security (RLS)

1. Open your Supabase project dashboard.
2. Go to **SQL Editor → New Query**.
3. Paste the full contents of `supabase/migrations/001_lifeos_schema.sql` and click **Run**.

This creates:
- `profiles` (plus automatic profile creation on signup)
- `tasks`
- `habits`
- `habit_completions` (with a unique `(habit_id, completed_date)` constraint)
- `calendar_events`
- Indexes and strict RLS policies so every user can only read, create, update, and delete their own records (`auth.uid() = user_id`).

---

## 3. Supabase Authentication Settings

1. Go to **Authentication → Providers → Email** and make sure **Email** is enabled.
2. (Recommended) Keep **Confirm email** enabled for production, or disable it during local testing for instant login without clicking a verification email.
3. Under **Authentication → URL Configuration**, add `http://localhost:5173` to **Site URL** and **Redirect URLs**.

---

## 4. Optional Server-Side AI Planner

When `VITE_AI_PLANNER_ENDPOINT` is empty, LifeOS automatically uses its built-in **Smart Fallback Planner** (zero API cost).

To enable server-side AI planning later:
1. Deploy `supabase/functions/ai-daily-planner/index.ts` via the Supabase CLI.
2. Store your AI provider secret on the server (`supabase secrets set AI_API_KEY=...`).
3. Set `VITE_AI_PLANNER_ENDPOINT` in `.env` to your Edge Function URL.
