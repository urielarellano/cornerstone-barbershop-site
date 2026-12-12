# Site updates still to do

Most of this is done in the admin (`/admin`), with no code. The path in *italics* says where. Items that need code are marked **[code]**.

## Now

- [x] Run `supabase/04-barber-access.sql` in the Supabase SQL Editor, so the second barber can save photos and prices.
- [x] Add a test photo and a test price, then delete both, to check that deleting works on the real project.

## Info to get from Emiliano

- [ ] His bio, in his own words, and a portrait. *Barbers > Profiles*
- [ ] 15 to 20 original photos of his cuts, with clients' OK to post them (a parent's OK for kids). *Photos*
- [ ] Shop phone number, if he wants one listed. *Shop info > Contact and text*
- [ ] Late and cancellation policy, and walk-in policy. Both answers are hidden drafts: fill them in, then tick "Show on the site". *Shop info > FAQ*
- [ ] Check that the hours and prices copied from Booksy are still right. *Barbers > Hours* and *Shop info > Prices*
- [ ] Longer reviews worth featuring. *Reviews*
- [ ] A main photo to replace the corner illustration, if he wants one. *Shop info > Contact and text*

## Jon Angulo

His name, prices, hours, Booksy link and two reviews came from his Booksy page in December 2026.

- [x] Run `supabase/05-jon.sql` in the Supabase SQL Editor.
- [ ] A portrait, and a bio in his own words. Booksy had neither, so the bio is a short stand-in. *Barbers > Profiles*
- [ ] Instagram link. Ask him: `jongulo1` has his name, but nothing on it shows it is the barber. *Barbers > Profiles*
- [ ] Ask him to check his prices and hours. *Shop info > Prices* and *Barbers > Hours*
- [ ] Create his login. *Barbers > Logins*
- [ ] His photos. He can add these himself once he can sign in.

## Booking and ratings

- [x] "Book a cut" opens "Pick your barber", and each name goes to the right page.
- [x] Each barber has their own rating. The top of the page adds them together.
- [x] The "How do I book?" answer mentions picking a barber.
- [ ] If Emiliano's Booksy link changes when he renames his page, update it in **two** places: *Barbers > Profiles*, which also feeds his rating, and *Shop info > Contact and text*.
- [ ] If they ever share one Booksy page, put the same link in all three places. The Book buttons then go straight there.

## When the new shop is ready

- [ ] Add the street address. This turns on the map and the directions link, so leave it empty until then. *Shop info > Contact and text*
- [ ] Replace the "new shop is on the way" note with parking or entrance details. *Shop info > Contact and text*
- [ ] Use the same name, address and hours on Booksy, Facebook, Instagram and a Google Business Profile. In December 2026 the Facebook page was still named "Clippedbymill".

## Going live

- [ ] Emiliano creates the Netlify account. The deploy steps are in `README.md`.
- [ ] Test sign-in on the deployed site. Some newer Next.js versions have had trouble with `proxy.ts` on Netlify.
- [ ] Push a small change and confirm it goes live. Netlify's free plan may hold back pushes to a private repo from someone outside the account.
- [ ] Create Emiliano's owner login with `supabase/02-make-owner.sql`.
- [ ] Turn off public sign-ups in Supabase's Authentication settings.
- [ ] Buy the domain in Emiliano's name and connect it. Then set `NEXT_PUBLIC_SITE_URL` to it and redeploy.
- [ ] Turn off the GitHub Pages preview and delete `.github/workflows/preview.yml`.
- [ ] The day after launch, check the daily sync's log in Netlify.

## To decide

- [ ] Should Emiliano approve Jon's photos before they show? Right now they go live immediately. **[code]**
- [ ] Is Booksy OK with the site reading the ratings from the public pages automatically? Worth asking them.
- [ ] A Spanish version of the site? **[code]**
- [ ] Online payment or checkout later? Look at Booksy's own payments first. **[code]**
