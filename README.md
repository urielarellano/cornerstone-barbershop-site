# The Cornerstone Barbershop

Public site plus a phone-friendly admin at `/admin`. Next.js, TypeScript, Tailwind, Supabase.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000. Until Supabase is connected, the page shows sample content and the admin stays locked.

## Connect Supabase

1. Create a project at supabase.com. Pick a US region and keep the Data API turned on.
2. **SQL Editor > New query**: paste all of `supabase/01-schema.sql` and run it once. Then do the same with `supabase/03-barber-prices.sql`, `supabase/04-barber-access.sql` and `supabase/05-jon.sql`.
3. **Authentication > Users > Add user > Create new user**: enter an email and password, and auto-confirm it.
4. **SQL Editor**: paste `supabase/02-make-owner.sql`, put that email in, and run it. It should return one row.
5. Fill in `.env.local` (copy `.env.example` if it's missing):
   - URL and publishable key: the **Connect** button at the top of the project.
   - Secret key: **Settings > API Keys**. Keep it private and never commit it.
   - `CRON_SECRET`: any long random string.
6. Restart `npm run dev` and sign in at http://localhost:3000/login.

Also turn off public sign-ups in the Authentication settings. A stranger's account can't edit anything, but there's no reason to allow them.

## Who can do what

| | Owner | Barber |
|---|---|---|
| Photos, prices, hours | Everyone's | Their own |
| Reviews, barber profiles, FAQ, site text | Yes | No |
| Create and remove barber logins | Yes | No |

The database enforces this, not only the screens.

## Where things are

- `src/app/page.tsx`: the public page
- `src/app/globals.css`: colors and shared styles
- `src/lib/admin-fields.ts`: every editable field. Add a site text field here, then use it in `page.tsx`.
- `src/app/admin/`: the admin
- `src/lib/booksy.ts`: reads each barber's rating and review count from their public Booksy page

## Preview

Every push to `main` publishes the public page to GitHub Pages with sample content, using `.github/workflows/preview.yml`. It has no admin and no Supabase connection. It needs **Settings > Pages > Source** set to **GitHub Actions**. Once the real site is live, delete that file and turn Pages off.

## Deploy

Works on Vercel or Netlify. Vercel's free Hobby plan is for non-commercial use only, so a shop's site needs Vercel Pro.

1. Push to GitHub and import the repo in Vercel or Netlify.
2. Add the same five variables from `.env.local`, with `NEXT_PUBLIC_SITE_URL` set to the live address.
3. Deploy. Once a day the host calls `/api/cron/daily`, which updates the Booksy ratings and keeps a free Supabase project from pausing. Check its log after the first day.

The daily schedule is in `vercel.json` for Vercel and `netlify/functions/daily-sync.mts` for Netlify. Each host ignores the other's file.
