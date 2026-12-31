# Daily Kindness ♥

One small act of kindness every day.

[Visit Daily Kindness](https://rajsalian2.github.io/daily-kindness/)

## Features

- 500 free or inexpensive challenges across five categories.
- 132 languages with a searchable language picker. Translations are machine
  generated and may need review by native speakers. Hindi has been rewritten
  in everyday language. New challenges are available in English and Hindi;
  other languages display new challenges in English.
- Languages load on demand. English and languages already used are cached
  for offline access after the service worker finishes installing.
- One shared challenge per category and calendar day in India Standard Time.
- Choose a category with the expandable picker. A completed day counts once.
- Category selections expire at midnight in India. Choose All categories to
  return to the daily rotation.
- Completions save the India date, timestamp, challenge ID, category and act type. Older date-only
  entries retain their dates with unknown IDs and categories.
- Family, friends, community, environment and self categories.
- Local streaks and completion history.
- Separate Today, Calendar, Weekly Report, Badges, Settings, About and Poster
  pages. A desktop sidebar becomes a keyboard-accessible mobile drawer.
- Calendar navigation, a Monday-to-Sunday weekly chart and milestone progress
  use the same local completion records.
- Swap a challenge once per India day before marking it done. Add or clear an
  optional private one-line reflection after completion.
- A streak freeze is earned every 7 completed days in a streak, up to 2 saved
  freezes. A freeze automatically covers a missed day while the streak is
  active. The calendar shows used freezes. Freeze history is calculated from
  the saved completion dates.
- Share weekly reports and unlocked badges as PNG images. Supported devices
  open the share menu, and other browsers download the image.
- Light and dark themes.
- Preview and share a 1080 × 1350 PNG kindness card using the phone's file share
  menu. Download the PNG when file sharing is unavailable.
- Installable, offline-capable web app.
- Printable QR poster and a privacy page.
- No accounts, ads or analytics.

## Screenshots

![Home page](./screenshots/home.png)

![Hindi language](./screenshots/hindi.png)

![Dark mode](./screenshots/dark-mode.png)

![Printable poster](./screenshots/poster.png)

## Run locally

Open a terminal in the project folder. If Python is installed, run

```powershell
python -m http.server 8000
```

Open http://localhost:8000/ in your browser. Press Ctrl+C to stop the server.
Localhost or HTTPS is needed for service workers. A file opened by double-clicking
will not support offline installation.

## Publish free on GitHub Pages

1. Open [the repository](https://github.com/RajSalian2/daily-kindness).
2. Make sure all files, including the assets folder, are committed to main.
3. Open Settings → Pages.
4. Under Build and deployment, select Deploy from a branch.
5. Select main and /(root), then Save.
6. Wait for the deployment and open the website link above.

GitHub Free supports Pages for public repositories. Check the Actions tab if
deployment fails. See the [GitHub Pages guide](https://docs.github.com/en/pages/quickstart).

## Google Search Console

1. Open [Search Console](https://search.google.com/search-console/).
2. Add a URL-prefix property for https://rajsalian2.github.io/daily-kindness/.
3. Choose HTML file verification. Download Google's file and upload it to the
   repository root with its original name and contents.
4. After deployment, confirm the file loads at the URL Google gives you.
   Return to Search Console and select Verify. Keep the file in the repository.
5. Open Sitemaps and submit
   https://rajsalian2.github.io/daily-kindness/sitemap.xml.
6. Use URL Inspection for the home page and select Request indexing when available.

Google determines whether and when to index the site.
See [verification help](https://support.google.com/webmasters/answer/9008080) and
[URL Inspection help](https://support.google.com/webmasters/answer/9012289).

## Optional custom domain

A domain may have a registration cost. Verify ownership in your GitHub account's
Pages settings, then enter the domain in this repository's Settings → Pages.
Configure the DNS records described in
[GitHub's custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
For a subdomain, the CNAME target is rajsalian2.github.io. Wait for the DNS check
and enable Enforce HTTPS when available. For an apex domain, follow GitHub's
current DNS record instructions.

Update the absolute URLs in the HTML, sitemap, robots.txt, QR code, social
preview and this README if you change the domain. Test the new address first.

## Updating

Edit the files and commit the changes. Increase the cache version in sw.js
when changing app files. The service worker downloads the new files and
activates the update automatically when online. The updated app checks for
updates on opening, when returning online and periodically while open.
Older versions may require closing and reopening the app once.
Keep the localStorage key `daily-kindness-v1` unchanged to preserve progress.

Keep challenge IDs and order stable when editing challenges. The 500-item
library has 100 challenges per category. Adding challenges changes the daily
rotation on update. Saved completions retain their IDs.

Language files live in `locales/`. The language names and reading directions
are listed in `languages.js`. Keep the `daily-kindness-v1` storage key and
the completion record format when making future updates.

Navigation is shared by `navigation.js`. Calendar, weekly and badge page views
are in `views.js`. The Settings page controls the same language and theme
preferences as the header.

## Challenge library

The library contains 500 challenges, with 100 in each category. New entries
are available in English and Hindi. Other languages use English when a
challenge translation is unavailable. The duplicate review refined some
overlapping prompts while keeping their IDs. Earlier completions retain
the original wording through challenge-archive.js.

## Sharing a kindness card

Tap Share card to preview the current challenge, date, category, streak and
site link. The PNG is prepared in advance. Share image opens the device share
menu when file sharing is supported. Otherwise, use Download card. Private
reflections are never included. Weekly and badge images remain available.

## Bonus acts and history

After the daily challenge, choose Do another for a bonus act. Choose a
category to change the next bonus category. Challenges in a category are
cycled before repeating. The streak counts each date once, while the weekly
report and calendar count all acts. Category badges count distinct IDs.

Use Add reflection or Edit reflection to open the private bottom sheet.
Save, cancel or delete a reflection. Calendar history can be searched by
date, challenge or reflection. Select a calendar date to filter its acts.

## Mobile layout

The header keeps the menu, centred brand and theme toggle on one row on
phones. Language selection lives in the sidebar and mobile menu. The home
page uses compact spacing, equal progress boxes and a short entrance animation.
Reduced-motion settings disable the entrance and floating hearts.

## Motion and accessibility

Pages use progressive View Transitions where supported. The drawer, challenge
swap, completion, badges, calendar, charts and theme switch have optional
animations. Reduced-motion preferences are respected and actions still work
without animation support. Shared effects live in motion.js and styles.css.

## Reminders and backups

In Settings, choose an India-time reminder and download the `.ics` file.
Import the file into your calendar to enable the daily event and its alert.
Calendar apps may ask you to allow notifications.

Export a JSON backup from Settings to keep your progress. It includes any
private reflections, so store it safely. Import merges dates with existing
history, keeps existing details when they conflict, and restores the backup's
language and theme when available. Import never sends the file to a server.

## Privacy and safety

Completed dates and preferences stay in browser localStorage. The app has no
backend. The hosting provider may receive normal connection information.
External sharing apps have their own privacy policies. Clearing site data
can erase progress. Skip any activity that feels unsafe or uncomfortable and
ask permission before using another person's time or belongings.

## Testing checklist

- [ ] Home page and today's challenge load on a phone.
- [ ] Mark as done updates the streak and history.
- [ ] Progress survives a refresh.
- [ ] English and Hindi switch correctly.
- [ ] Arabic or Hebrew mirrors the layout and reads right to left.
- [ ] An old date-only history keeps its streak after migration.
- [ ] Category choices reset on the next India date.
- [ ] A previously used language works offline after an update.
- [ ] Sidebar links open the correct pages on a desktop.
- [ ] On mobile, open the menu, navigate with Tab and close it with Escape.
- [ ] Move between calendar months and report weeks.
- [ ] Change the theme in Settings and check that it persists.
- [ ] Swap once, complete the challenge and save or clear a reflection.
- [ ] Export a backup, import it and check that dates are not duplicated.
- [ ] Download and import the daily calendar reminder.
- [ ] Share a weekly image and an unlocked badge.
- [ ] Check freeze markers and balance using a test history.
- [ ] Light and dark modes work.
- [ ] WhatsApp and native sharing work where supported.
- [ ] About and privacy page opens.
- [ ] Poster prints on A4 and its QR code opens the live site.
- [ ] After the first online visit, the site reloads offline.
- [ ] Keyboard focus is visible.
- [ ] Sitemap and social preview image load on the live site.
