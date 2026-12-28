# IWM Angular workspace

The app now uses Angular standalone components and Angular Router. Angular 22 is configured with functional session and role guards, public login/register/password recovery routes, a centralized detail service, and Vercel deep-link fallback.

## Run and build

Run `npm install`, then `npm start` for the Angular development server. `npm run build` reads the Supabase environment variables and produces the Vercel output in `dist/iwm/browser`.

## Supabase configuration

Set these exact Vercel environment variable names for the **Production** environment:

- `NEXT_PUBLIC_SUPABASE_URL` — your project URL, such as `https://<project-ref>.supabase.co`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — the project's publishable key. Existing projects can use `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead.

The URL and publishable key are embedded into a generated Angular config at build time. Vercel builds now fail with the missing variable name if either value is absent, instead of deploying an app that silently has no Supabase client. Only the public publishable/anon key belongs here; never use a service-role or secret key. After adding or changing either variable, redeploy the latest commit to **Production** so the new build receives the values. Supabase Auth restores the session before route guards decide whether to show protected pages. Roles are read from server-managed `app_metadata`; the backend must still enforce permissions with RLS and API policies.

To verify after redeploying, open the latest **Production** deployment's build log and confirm the Angular build succeeds. Visit `/login`, sign in with a real Supabase Auth user, and confirm the protected dashboard opens after refresh. A missing variable now fails the Vercel build with its exact name; an auth error after a successful build points to the Supabase URL/key value, Auth user, or Supabase Auth settings.

Run [`supabase-bookings.sql`](supabase-bookings.sql) in Supabase SQL Editor to create the booking table and policies. Creative booking requests go through `@supabase/supabase-js` and are inserted directly into `public.bookings`. The app fetches booking detail and list data from Supabase; bookings remain private under the configured RLS policy.

## Dynamic routes

- `/properties/:id`, `/services/:id`, `/creators/:id`, `/projects/:id`, `/bookings/:id`
- `/events/:id`, `/offers/:id`, `/rentals/:id`, `/maintenance/:id`, `/inspections/:id`
- Public detail routes: `/public/properties/:id` and `/public/creators/:id`

Cards and related records use the shared `DetailService` to set the selected item before Angular Router navigation. Direct URLs and refresh resolve from the route parameter. Booking records are retrieved from Supabase; the property, creator, service, project, calendar, rental, offer and inspection records in this workspace are still sample data.

## Source files

- `src/app/app.routes.ts` — public, guarded, role-restricted, and dynamic detail routes.
- `src/app/core/auth.service.ts` and `auth.guard.ts` — shared session restore, login state, and functional route guards.
- `src/app/core/detail.service.ts` — centralized item lookup, selected detail state, cache, booking reads, and booking writes.
- `src/app/pages/` — login, dashboard, collection, detail, and booking views.
- `src/styles.css` — migrated IWM blue/black responsive visual system and motion.
- `scripts/generate-supabase-config.mjs` — generates the Angular Supabase config from the two required environment variables.
- `supabase-bookings.sql` — booking table and row-level access policies.
- `angular.json`, `vercel.json` — Angular build and Vercel deep-link configuration.

The previous vanilla Vite source remains in the folder as a reference while the Angular app is developed. Vercel builds the Angular `src/` app.
