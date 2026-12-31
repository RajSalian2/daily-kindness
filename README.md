# Daily Kindness ♥

One small act of kindness every day.

[Visit Daily Kindness](https://rajsalian2.github.io/daily-kindness/)

## Features

- 105 free or inexpensive challenges across five categories.
- 132 languages with a searchable language picker. Translations are machine
  generated and may need review by native speakers.
- One shared challenge per category and calendar day in India Standard Time.
- Choose a category with the expandable picker. A completed day counts once.
- Family, friends, community, environment and self categories.
- Local streaks and completion history.
- Light and dark themes.
- WhatsApp and native sharing where supported.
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

Keep challenge order stable to preserve the daily schedule.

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
- [ ] Light and dark modes work.
- [ ] WhatsApp and native sharing work where supported.
- [ ] About and privacy page opens.
- [ ] Poster prints on A4 and its QR code opens the live site.
- [ ] After the first online visit, the site reloads offline.
- [ ] Keyboard focus is visible.
- [ ] Sitemap and social preview image load on the live site.
