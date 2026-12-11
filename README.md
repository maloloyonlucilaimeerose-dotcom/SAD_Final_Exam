# Study Grove

Study Grove is a small, public study toolkit for students. It includes a working focus/break timer, a session checklist, and practical study-method notes. It has no sign-in, authentication, or backend.

## Run locally

Open `index.html` in a browser, or serve the folder locally:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`. The website itself is static and needs no install step.

To run the same checks and build used by CI, install Node.js 22+ and Python 3.12+, then run:

```powershell
npm ci
node --check script.js
node --check scripts/build.mjs
python scripts/check_site.py
npm run build
python scripts/check_site.py dist
```

The generated production files are in `dist/`.

## GitHub branch and CI rules

Create these branches in your own repository:

- `main` — production branch.
- `develop` — integration and testing branch.
- `dev/<your-name>` — your personal working branch (replace the placeholder with your name or GitHub username).

Work on `dev/<your-name>`, push it, and open a Pull Request with **base `develop`** and **compare `dev/<your-name>`**. Merge to `main` only after integration and promotion.

The GitHub Actions workflow in `.github/workflows/ci.yml` runs for Pull Requests whose **base is `develop`** and pushes to `develop`. It does not run on personal-branch pushes or on `main`. CI installs the dependency lockfile, checks JavaScript syntax and website assets, builds the static site, and checks the built output. The site has no third-party npm dependencies.

## Vercel deployment rules

1. Import your GitHub repository into Vercel and set **Production Branch** to `main`.
2. In Vercel project settings, set **Ignored Build Step** to `sh scripts/skip-vercel-build.sh`. Vercel ignores commits on every branch except `main`, so PRs and updates on `develop` or `dev/<your-name>` do not create deployments.
3. Keep the build command as `npm run build` and the output directory as `dist` (also defined in `vercel.json`).
4. Merge the approved production update to `main`. Vercel builds and publishes the production site.

The ignore script relies on Vercel's `VERCEL_GIT_COMMIT_REF` variable. The script returns “do not ignore” only for `main`.
