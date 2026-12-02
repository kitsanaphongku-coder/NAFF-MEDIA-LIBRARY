# NAFF Media Library — Web app

This Next.js app uses Supabase Auth, PostgreSQL, and a private Supabase Storage bucket.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` from the Supabase project's API Keys settings. Keep the service-role key server-side; never add a `NEXT_PUBLIC_` prefix to it.
3. From this directory, run `npm install` and `npm run dev`.

The Supabase schema and access policies are in `../supabase/migrations/`. Apply the migration to the new Supabase project before using the app. If Supabase GitHub integration is enabled, set its working directory to `.` at the repository root and use `main` as the production branch; the migration must be committed and pushed before that integration can apply it.

## First administrator

After applying the migration, create the first user in Supabase Dashboard → Authentication → Users → Add user. Then run this query in SQL Editor, replacing the email with that user's email:

```sql
update public.profiles
set role = 'admin'
where email = 'admin@example.com';
```

The migration intentionally does not create a default account or password.

## Vercel

Import the GitHub repository in Vercel and set **Root Directory** to `web`. Add these environment variables for Preview and Production:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only; needed to create staff accounts)
- `NEXT_PUBLIC_SITE_URL` (the deployed site URL)

In Supabase Authentication → URL Configuration, set the production site URL and add the Vercel preview/deployment URLs to the redirect allow list as needed.

For password recovery, set the production site URL to the deployed origin (for example, `https://naff-media-library.vercel.app`) and add the exact redirect URL `https://naff-media-library.vercel.app/reset-password` to the allow list. In **Authentication → Email Templates → Reset Password**, make the reset link point to the app's confirmation page using the token hash, for example:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery">Reset password</a>
```

The confirmation page requires the user to click a button before consuming the one-time token, preventing email link scanners from using it first. Users can request a recovery email from the **Forgot password?** link on the sign-in page; use that link rather than sending recovery emails from the dashboard. Local recovery links require the local development server to be running.

## Features and data migration

The web app provides sign-in, role-aware dashboard, media/document libraries, private uploads up to 50 MB, draft/publish workflow, category management, and admin user management. RLS policies enforce active-user, owner, and administrator access. Supabase Storage keeps uploaded objects private and serves them through short-lived signed URLs.

Existing MySQL records, password hashes, and files in the old `uploads/` folder are not imported by the schema migration. Transfer them separately after the new project is validated; PHP password hashes also require a deliberate account migration or password reset.
