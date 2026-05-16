# Deploy — GitHub Pages, free, no Netlify/Vercel

This guide assumes you've already completed [SETUP.md](SETUP.md) and have a working local app.

## One-time setup

### 1. Create the GitHub repo

```bash
# from /Users/eespinoz/our-money-board
gh repo create our-money-board --public --source=. --remote=origin
# or, in the GitHub UI: create "our-money-board" (public), then:
# git remote add origin https://github.com/YOUR_USER/our-money-board.git
git push -u origin main
```

The repo must be **public** for free GitHub Pages, OR you need a paid GitHub plan to publish a private repo's Pages site. Public is fine because the `.env.local` file with your Supabase keys is git-ignored, and Supabase RLS protects your data even if the anon key is exposed (it's designed to be).

### 2. Enable GitHub Pages

1. In the repo, go to **Settings → Pages**.
2. Under **Source**, choose **GitHub Actions**.
3. That's it — the workflow in `.github/workflows/deploy.yml` will run on every push to `main`.

### 3. Add Supabase secrets

1. **Settings → Secrets and variables → Actions → New repository secret**.
2. Add two secrets (paste the same values from your local `.env.local`):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### 4. Push (or re-push) to kick off the deploy

```bash
git commit --allow-empty -m "chore: trigger pages deploy"
git push
```

In **Actions** you'll see the workflow run. ~1 minute later, the green check means it's live at:

```
https://YOUR_GITHUB_USERNAME.github.io/our-money-board/
```

## Important — the `base` path

This app is configured with `base: '/our-money-board/'` in `vite.config.js`. That's required because GitHub Pages serves the site under a subpath. If you ever rename the repo, update `base` to match. The `404.html` in `public/` handles browser refreshes on deep links — together with the `HashRouter`, refreshes will work correctly.

## Local preview of the production build

```bash
npm run build
npm run preview
```

## Updating the app

Just commit and push. The workflow rebuilds and redeploys.

```bash
git add .
git commit -m "feat: whatever"
git push
```

## Custom domain (optional, later)

If you want `money.espinoza.family` instead of `*.github.io/our-money-board/`:

1. Buy/own a domain.
2. In **Settings → Pages → Custom domain**, enter your domain.
3. Add a CNAME DNS record pointing to `YOUR_GITHUB_USERNAME.github.io`.
4. Update `base` in `vite.config.js` to `'/'` and `index.html`'s favicon path accordingly.
5. Update `vite.config.js` accordingly so paths resolve correctly.

## Troubleshooting

**404 on `/our-money-board/` after deploy.** Make sure Pages source is "GitHub Actions" (not "Deploy from a branch").

**App loads but data calls fail.** Open browser devtools → Network → look for calls to `*.supabase.co`. If you see `401 Unauthorized`, your `VITE_SUPABASE_ANON_KEY` secret is wrong. If you see CORS errors, your `VITE_SUPABASE_URL` is wrong.

**White screen, console says `Cannot read property of undefined`.** The deployed `base` doesn't match your repo name. Re-check `vite.config.js`.
