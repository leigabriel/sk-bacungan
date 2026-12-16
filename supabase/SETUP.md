# Database and account setup

The website needs a Supabase project for accounts and content. Without one it
still builds, but login, the dashboards, and database content are unavailable.

## Setup

1. Create a project at supabase.com.
2. Open **SQL Editor**, paste all of `supabase/schema.sql`, and run it. Then
   paste and run each file in `supabase/migrations/` in order (today:
   `001_public_modules.sql`). Both are safe to run again, and the migration
   never drops a column or deletes a row.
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

## Trash and permanent deletion

Announcements, blogs, officials, and the Transparency records (budgets,
allocations, expenses, projects, documents) are not erased by **Delete**. They
move to **Trash**, disappear from the website and from totals, and can be
restored with the draft, published, or archived state they had. **Delete
permanently** is a separate step with its own confirmation. The database
refuses to erase a record that is not already in Trash, and nothing is removed
automatically. Uploaded files are deleted only when no other record, trashed
ones included, still uses them.

Deleting a budget permanently also deletes its allocations. Receipts and
vouchers go in a private bucket (`records`) that only admins can open, through
short-lived signed links; they are never linked on the public pages. Everything
else uploaded is public to anyone with its link.

## Legal notes

This website is an extra channel. It does not replace what the SK must submit
or post under RA 10742 as amended by RA 11768, its Revised IRR, and DBM-DILG-NYC
JMC No. 1, s. 2025 (for example the SK Full Public Disclosure Policy Board, the
barangay bulletin board and conspicuous places, and the submission to the
city or municipal budget officer). The document types in the Transparency form
follow the planning and budget documents named in that circular (CBYDP, ABYIP,
annual and supplemental budgets, quarterly statements of receipts and
expenditures) plus the annual financial report, project accomplishment report,
and SK resolutions. The SK should confirm the list and the Secretary and
Treasurer rules against the current text. No financial or official data is
supplied with the site; every figure comes from what the SK enters.

## Tests

Run these on a throwaway database. Each rolls back what it creates.

- `supabase/tests/rls_test.sql` checks the account and access rules.
- `supabase/tests/modules_test.sql` checks Trash, publication visibility,
  expiry, the private bucket, official seat rules, slugs, and the data checks of
  the migration. Run it after the schema and the migration.

## Before going live

- Use a separate production project with new keys. Do not reuse temporary keys.
- Turn **Confirm email** back on and set up your own SMTP sender.
- Set the **Site URL** and allowed redirect URLs to the real domain.
- Turn on CAPTCHA and review the Auth rate limits. The Contact form accepts
  messages from visitors and has no spam protection of its own.
- Raise the password requirements in Auth settings.
- Enable database backups.
- Images and documents are stored in public buckets. A file is reachable by
  anyone who has its link, even while its record is a draft or in Trash until it
  is deleted permanently. Do not upload private files there; receipts and
  vouchers use the private `records` bucket instead.
- Have the SK review the Terms and Conditions and the Privacy Policy.
- There is no "forgot password" page yet. Reset passwords from the Supabase
  dashboard.
