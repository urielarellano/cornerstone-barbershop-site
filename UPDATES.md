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

## Second barber

- [ ] Name, title, bio and portrait, replacing the "Second barber" placeholder. *Barbers > Profiles*
- [ ] Instagram link. *Barbers > Profiles*
- [ ] Create their login. *Barbers > Logins*
- [ ] Their photos, prices and hours. They can add these themselves once they can sign in.

## When both Booksy links are live

- [ ] Add the second barber's Booksy link. *Barbers > Profiles*
- [ ] Check that "Book a cut" now opens "Pick your barber", and that each name goes to the right page. This turns on by itself once the two profiles have different links.
- [ ] If they share one Booksy page instead, put the same link on both profiles and in *Shop info > Contact and text*. The main booking buttons then go straight there.
- [ ] If Emiliano's Booksy link changes when he renames his page, update it in **two** places: *Barbers > Profiles* and *Shop info > Contact and text*. The second one also feeds the star rating.
- [ ] Press "Check Booksy now" and confirm the rating still updates. *Reviews*
- [ ] Update the "How do I book?" answer to mention picking a barber. *Shop info > FAQ*
- [ ] **[code]** Decide how to show ratings. The stars and review count come only from the Booksy link in *Shop info*, which is Emiliano's. Either say whose rating it is, or show one for each barber.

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

- [ ] Should Emiliano approve the second barber's photos before they show? Right now they go live immediately. **[code]**
- [ ] Is Booksy OK with the site reading the rating from his public page automatically? Worth asking them.
- [ ] A Spanish version of the site? **[code]**
- [ ] Online payment or checkout later? Look at Booksy's own payments first. **[code]**
