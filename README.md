# Bhaaj Laundry

Laundry and dry-clean pickup in Dhaka. Count your garments, see an estimate, choose a pickup round and send the request on WhatsApp.

A laundry and dry-clean theme with a basket price estimator, pickup rounds with cut-off times and WhatsApp requests. "Bhaaj" means fold.

**Live preview:** https://vimverselab-cms.github.io/laundry-service/

An [Astro](https://astro.build) theme for the Vimverse Lab CMS. Pages: `/`, `/pickup`, `/policy`, `/service`.

## 1. Fork

Open https://github.com/vimverselab-cms/laundry-service and press **Fork**, choosing your own account or organization.
A fork of a public repository is also public.

## 2. Install in the CMS with the GitHub App

1. Sign in to your CMS admin as the site admin.
2. Open **Setup** and press **Connect GitHub**.
3. Install the CMS GitHub App on the account that holds your fork, and give it access to that repository.
4. Choose **Choose existing**, pick the fork and finish the wizard. The CMS detects the theme by
   `cms.config.json` and `src/cms/`, so it installs nothing over your files.
5. At the deploy step choose **hosting platform deploys it**.
   Leave **Run the CMS checks on GitHub Actions** off. This theme uses pnpm, and the workflows the CMS writes
   (CI, SSH, FTP) use npm. For your own server, use the files in `workflows/` of this repository instead.

One CMS admin manages one site, and one repository can belong to only one site.

## 3. Deploy

### GitHub Pages (already set up)

The workflow `.github/workflows/pages.yml` publishes the site on every push to `main`. In your fork open
**Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**, then run the workflow once from the
**Actions** tab. The address is `https://<your-account>.github.io/<repository>/`. If you add a custom domain under
**Settings → Pages**, the next run builds for the domain automatically.

### Vercel

1. At https://vercel.com/new import your fork. Vercel detects Astro (install `pnpm install`, build `pnpm build`, output `dist`).
2. Set the Node.js version to 22.
3. Add these environment variables, then deploy (no base path is needed):

| Variable | Value |
|---|---|
| `PUBLIC_SITE_URL` | your address, for example `https://www.example.com` |
| `PUBLIC_CMS_ADMIN_ORIGINS` | optional. The CMS admin addresses allowed to edit visually. Not set, `https://8000.syedamirali.me` and `https://cms.vimverselab.com` are allowed. Set your own list to replace them, or `none` to allow no admin |

## 4. Custom domain

1. In the Vercel project open **Settings → Domains** and add your domain.
2. At your DNS provider create the records Vercel shows (usually an `A` record for the root domain and a
   `CNAME` for `www`). Vercel issues the HTTPS certificate when they resolve.
3. In the CMS open **Settings → Live address** and enter the same address. Redeploy if you changed
   `PUBLIC_SITE_URL`.

### Which CMS admins may edit the site

The visual editor only answers a CMS admin whose address is on a list. By default that list is
`https://8000.syedamirali.me` and `https://cms.vimverselab.com`. Change it with the variable
`PUBLIC_CMS_ADMIN_ORIGINS` (comma-separated, replaces the defaults) or switch it off with `none`:

- GitHub Pages: repository **Settings → Secrets and variables → Actions → Variables**, name `CMS_ADMIN_ORIGINS`.
- Vercel: **Settings → Environment Variables**, name `PUBLIC_CMS_ADMIN_ORIGINS`.
- Locally: `.env`, see `.env.example`.

## Edit the content

| What | Where |
|---|---|
| Page texts, links, images | visual editor, stored in `content/data/` |
| Page titles and descriptions | `content/seo/` |
| Colours | `content/globals/theme.json` |
| Products and other lists, order number | the scripts in `public/` (not editable in the CMS) |

All businesses, people and organisations shown are fictional samples. Before going live, replace the sample names,
phone and payment numbers, addresses, prices and photos.

## Make it yours

- **Name, phone and WhatsApp:** edit `public/assets/js/config.js`.
- **Garment rates:** edit `ITEMS` in `public/assets/js/data.js`. Each price column belongs to one service. `null` means priced after inspection. Leave a column out when the service does not suit the garment.
- **Services:** edit `SERVICES` in `public/assets/js/data.js`. `key` names the price column, `hours` is the usual turnaround and `express` says if it can be done faster.
- **Express, minimum and free delivery:** edit `pricing` in `public/assets/js/config.js`. The estimate is items + add-ons + express % on wash and press items + area charge. The area charge is free when items and add-ons reach `freeDeliveryAbove`.
- **Areas, rounds and cut-off times:** edit `ZONES` in `public/assets/js/data.js`. `slots` holds the start hour of each two-hour round and `cutoff` is how many hours before it booking closes. The Friday rule is `pickup` in `public/assets/js/config.js`.
- **Add-ons:** edit `ADDONS` in `public/assets/js/data.js`. Each is charged once for an order.
- **Turnaround rings, reviews and questions:** edit the page text (`content/data/home.json`).
- **Colours:** change the variables at the top of `public/assets/css/style.css`. `:root` is the light theme, `.dark` is the dark theme. The light colours also come from `content/globals/theme.json`, which wins over `:root`.
- **Fonts:** change the Google Fonts link in each file in `src/pages/` and the `--font-*` variables in `public/assets/css/style.css`.
- **Photos:** replace the Pexels number in `public/assets/js/data.js` or the `src` in the page, then update `CREDITS.md`.

## How WhatsApp works

Each form builds a message with a reference ID and opens `wa.me` with the text filled in. Nothing is sent until the visitor presses send in WhatsApp, and nothing is charged on the site. Messages are kept under about 1,800 encoded characters; long lists are shortened. The last 20 submissions stay in the visitor's own browser.

## Before you sell or launch

- [ ] Check that the claims on the care label match how you really work.
- [ ] Set your own claim period and damage limit in the page text (`content/data/policy.json`).
- [ ] Replace the sample business name, people, reviews, prices and contact details.
- [ ] Read the page text (`content/data/policy.json`) with someone who knows your business. It is sample text, not legal advice.

## Licence

The theme is released under the [MIT licence](LICENSE). Third-party images, fonts, icons and libraries are not
covered by it and keep their own licences. Photo sources are listed in [CREDITS.md](CREDITS.md).

## Develop

Needs Node.js 22.12 or newer and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev
pnpm cms:check && pnpm build
```

The original build brief is in [AGENT_PROMPT.md](AGENT_PROMPT.md).
Rules for developers and coding agents are in [AGENTS.md](AGENTS.md), and how the site works with the CMS in [CMS.md](CMS.md).
