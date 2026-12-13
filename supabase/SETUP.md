# Database and account setup

The website needs a Supabase project for accounts and content. Without one it
still builds, but login, the dashboards, and database content are unavailable.

## Setup

1. Create a project at supabase.com.
2. Open **SQL Editor**, paste all of `supabase/schema.sql`, and run it. It is
   safe to run again.
3. In **Authentication > Sign In / Providers > Email**, turn off **Confirm
   email** for development.
4. Copy `.env.example` to `.env.local` and fill in the project URL and the
   anon (publishable) key from **Project Settings > API**. Never use the
   `service_role` or secret key in this app, and never commit `.env.local`.
5. Run `npm install`, then `npm run dev`. On a host such as Vercel, add the same
   two variables and redeploy.

## Making an administrator

Everyone who registers is a Resident. To make an account an Admin, register it on
the website first, then run this in the SQL Editor:

```sql
update public.profiles set role = 'admin' where email = 'name@example.com';
```

Roles cannot be changed from the website or with the anon key.

## Tests

`supabase/tests/rls_test.sql` checks the access rules. It rolls back everything
it creates.

## Before going live

- Use a separate production project with new keys. Do not reuse temporary keys.
- Turn **Confirm email** back on and set up your own SMTP sender.
- Set the **Site URL** and allowed redirect URLs to the real domain.
- Turn on CAPTCHA and review the Auth rate limits. The Contact form accepts
  messages from visitors and has no spam protection of its own.
- Raise the password requirements in Auth settings.
- Enable database backups.
- Uploaded files are stored in public buckets. A file is reachable by anyone who
  has its link, even while its record is a draft. Do not upload private files.
- Have the SK review the Terms and Conditions and the Privacy Policy.
- There is no "forgot password" page yet. Reset passwords from the Supabase
  dashboard.
