# Nexora Digital Technology

A responsive storefront and card-design studio for custom identity cards and digital business cards. The app uses Next.js App Router and Supabase Auth/Postgres. Customer orders, contact inquiries, card templates, customer roles, and editable homepage copy are stored in the connected database; there are no demo accounts or simulated submissions.

## Requirements

- Node.js 20.9 or newer
- A Supabase project

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`: the project URL from Supabase Project Settings → API.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: the publishable/anon key from the same page. Never use a service-role key in the web application.
   - `NEXT_PUBLIC_SITE_URL`: the app's canonical origin (for example `http://localhost:3000` locally and the HTTPS production URL in production).
3. Apply `supabase/migrations/202612310001_initial_schema.sql` to the Supabase project. With the Supabase CLI, authenticate and link the project, then run `npx supabase db push`. Alternatively, run the migration in the Supabase SQL Editor.
4. In Supabase Authentication settings, set the Site URL and allow the matching `/auth/confirm` redirect URL for local and production origins. Configure the email provider and confirmation policy for your deployment.
5. Start the app with `npm run dev`.

The migration creates the database tables, indexes, signup profile trigger, starter templates, homepage copy, and row-level security policies. Keep RLS enabled. Do not expose a service-role key to the browser or add it to `NEXT_PUBLIC_*` variables.

## Bootstrap the first administrator

1. Create a normal account through the site's sign-up page and complete email verification if enabled.
2. In the Supabase SQL Editor, promote only the intended account using its verified email:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = lower('your-admin-email@example.com');
   ```

Public sign-up always creates customer accounts. Administrator access is checked server-side and enforced by database RLS; the application has no built-in admin password, shared login, or public role-selection flow. Admins can manage other account roles in the protected dashboard; database logic prevents removal of the last administrator.

## Product behavior

- The card studio loads active templates from Postgres, previews editable front/back layouts, and offers classic, matte-black, and white-and-gold finishes. Without Supabase configuration, an explicitly non-persistent preview still lets visitors explore the design controls; it cannot save or submit orders.
- Signed-in customers can submit a design and order request. No payment is collected; the team confirms pricing and production details before starting.
- Visitors can submit contact inquiries; administrators can update their status.
- Customer dashboards show private order history and statuses.
- The protected `/admin` dashboard manages orders, inquiry statuses, customer roles, template publication, and homepage copy.
- The public marketing pages remain readable without Supabase configuration. Authenticated features and database-backed tools require a correctly configured Supabase project.

## Validation and deployment

Run `npm run lint`, `npm run typecheck`, and `npm run build` before deployment. Set the three environment variables in the deployment provider, apply database migrations, and configure the Supabase Auth callback URLs for the deployed HTTPS origin.
