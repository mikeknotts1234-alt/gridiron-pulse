GRIDIRON PULSE — COLLEGE FOOTBALL ONLY

PACKAGE CONTENTS
- index.html / styles.css / app.js: responsive college football app
- manifest.webmanifest / sw.js / icon.svg: installable PWA support
- supabase/functions/gridiron-data/index.ts: secure data-provider proxy template

WHAT IS INCLUDED
FBS, FCS, NCAA Division II and NCAA Division III division selector; schedule and score views; team directory UI; player watchlist; stats leaders UI; rankings; conference standings; postseason center; favorites; search; mobile layout; install-to-home-screen support.

IMPORTANT DATA STATUS
The app continues to label built-in sample records as sample data. Live games can be fetched after you deploy the Supabase Edge Function and configure a CollegeFootballData API key. Live scores do not become available just by uploading these files to GitHub Pages. Provider coverage varies by endpoint and division; the supplied proxy currently supports games and is deliberately limited to those endpoints.

SET UP LIVE GAMES (BEGINNER STEPS)
1. Create an account at https://collegefootballdata.com/ and request an API key.
2. Create a Supabase project at https://supabase.com/.
3. Install the Supabase CLI on a computer and log in: supabase login
4. Link your project: supabase link --project-ref YOUR_PROJECT_REF
5. Set the secret: supabase secrets set CFBD_API_KEY=YOUR_API_KEY
6. Deploy the function from this package folder: supabase functions deploy gridiron-data --no-verify-jwt
7. Copy the function URL: https://YOUR_PROJECT_REF.supabase.co/functions/v1/gridiron-data
8. Open GRIDIRON PULSE in Chrome, tap Connect live data, and paste that function URL. Do not paste the CFBD key into the app.

GITHUB PAGES
Upload the contents of this folder (not the folder itself) to the repository root. In GitHub: Settings > Pages > Deploy from a branch > main > /(root) > Save. Open the published HTTPS Pages URL.

INSTALL ON ANDROID
Open the GitHub Pages URL in Chrome. Use the Install app button if offered, or Chrome menu > Add to Home screen / Install app.

LIMITATIONS / NEXT BUILD STEP
This is an upgraded front-end and secure backend starter, not a fully provisioned production service. No Supabase project, provider account, API key, database, push-notification credentials, or external subscriptions are created by this ZIP. Player stats, rankings, team records, standings, news and bracket feeds still need endpoint-specific mappings and provider coverage checks before being labeled live. Favorites/watchlists are stored locally on the device; cloud sync and push notifications are not yet configured.
