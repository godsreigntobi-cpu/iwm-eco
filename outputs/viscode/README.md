# IWM Angular workspace

The app now uses Angular standalone components and Angular Router. Angular 22 is configured with functional session and role guards, public login/register/password recovery routes, a centralized detail service, and Vercel deep-link fallback.

## Run and build

Run `npm install`, then `npm start` for the Angular development server. `npm run build` writes Supabase browser runtime configuration from the build environment and produces the Vercel output in `dist/iwm/browser`.

## Supabase configuration

Vercel reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` during the build. The generated runtime config contains only the public anon key; do not place a Supabase secret or service-role key in either public variable. Supabase Auth restores the session before route guards decide whether to show protected pages. Roles are read from server-managed `app_metadata`; the backend must still enforce permissions with RLS and API policies.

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
- `scripts/write-runtime-config.mjs` — writes public Supabase browser configuration at start/build time.
- `supabase-bookings.sql` — booking table and row-level access policies.
- `angular.json`, `vercel.json` — Angular build and Vercel deep-link configuration.

The previous vanilla Vite source remains in the folder as a reference while the Angular app is developed. Vercel builds the Angular `src/` app.
