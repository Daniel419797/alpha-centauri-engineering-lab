# Operations

Owner: Daniel (GitHub `Daniel419797`), sole maintainer. This is a static, client-only
Next.js 15 gift site: no backend, database, API routes, telemetry or paid services.

## Environments and deployment

- Deployment: Two static targets serve the same `main` tree. (1) **Public mirror (canonical):**
  GitHub Pages at `https://daniel419797.github.io/alpha-centauri-engineering-lab/`, served
  from the orphan `gh-pages` branch (`legacy` branch source, folder `/`) because GitHub
  Actions jobs are blocked by an account billing lock (ADR-12). Publish with
  `npm run build:pages` (writes `out/` with the `/alpha-centauri-engineering-lab` base path
  and `out/.nojekyll`), then commit `out/` as a fresh orphan `gh-pages` commit using a
  temporary worktree and force-push `gh-pages` (exact commands in `README.md`). (2) **Vercel:**
  `https://alpha-centauri-engineering-lab-rge6.vercel.app/` builds `main` on the platform as
  a second live address. `.github/workflows/deploy-pages.yml` is the intended automated
  Pages path; when the Actions billing lock is cleared, set the Pages source to **GitHub
  Actions** and pushes to `main` deploy `out/` without manual publishing. `gh-pages` is
  generated output and must never be edited by hand. Local preview: `npm run build` then
  `npm run start` (default port 3000; Playwright uses port 3100).
- Configuration and secret names: none required at runtime and none stored in the repository.
  Build-time optional variables only: `GITHUB_PAGES=true` (set by `scripts/build-pages.mjs`
  to switch `next.config.ts` to static export with `trailingSlash`, `images.unoptimized` and
  `basePath`), `PAGES_BASE_PATH` (default `/alpha-centauri-engineering-lab`), and
  `NEXT_DIST_DIR` (alternate build directory). Publishing to `gh-pages` uses the maintainer's
  local git credential from the OS credential store; no token is committed or placed in the
  app.
- Migrations: none. There is no server-side data store. Browser progress lives only in
  guarded, versioned `localStorage` keys under `alpha-centauri:v2:` (`signal`, `calibration`,
  `note`, `proxima`); invalid or missing payloads fall back to defaults. A schema change must
  bump the `v2` prefix and keep read fallbacks rather than migrating old data in place.

## Observability and ownership

- Health check: request the mirror root and each route path (`/`, `/signal/`, `/atlas/`,
  `/atlas/cpu/`, `/overlord/`, `/logbook/`, `/proxima/`, plus a prefixed `_next` script and
  stylesheet and `/404.html`) and expect HTTP 200; an unknown path such as `/no-such-page/`
  must return HTTP 404 with the custom 404 page. Locally, `npm run build:pages` followed by
  `npx playwright test tests/pages-mirror.spec.ts` renders the exported tree under the
  Pages subpath and checks zero failed or external requests. GitHub Pages build status is
  visible at `https://api.github.com/repos/Daniel419797/alpha-centauri-engineering-lab/pages/builds/latest`
  and on the repository's Pages settings; Vercel exposes deployment status in its dashboard.
- Logs, metrics, and alerts: no application logs, metrics, analytics, RUM or alerting exist by
  design (privacy and zero-cost constraints). Only static-host request logs and platform
  build logs are available (GitHub Pages/Vercel dashboards). Verification evidence is kept in
  the repository: EDID evaluation logs under `.edid/evidence/`, the running record in
  `docs/verification.md`, and the timestamped notes in `docs/handoff.md`. Issues are found by
  manual smoke checks after each publish (HTTP status and asset sweep plus a browser pass at
  desktop and 390 px).
- Owner: Daniel (`Daniel419797`) owns the repository, Pages/Vercel settings, publishing and
  incident response. There is no on-call rotation or SLA; this is a personal gift site.

## Recovery

- Rollback: for an application regression, `git revert <bad-commit>` on `main`, push `main`
  (Vercel redeploys automatically), then rebuild and republish the mirror
  (`npm run build:pages`, fresh orphan commit from `out/`, force-push `gh-pages`). To roll back
  the mirror alone without touching source, force-push the previous good `gh-pages` commit
  (`git push --force origin <good-sha>:gh-pages`) and re-check the health URLs. No data
  migration or cache purge is required because the site has no server state; visitors may
  need a normal reload if a cached HTML/asset pair is stale.
- Backup and retention: source, tests, docs and the credited internal research plates live in
  git (`main` on GitHub, cloned locally). `gh-pages` is generated output reproducible from
  any `main` commit with `npm run build:pages`; it is therefore not backed up separately.
  Visitor progress is only in each visitor's browser and is intentionally not backed up.
  GitHub retains repository history and Pages deployments per platform policy.
- Restore procedure and last drill: clone the repository (or use the existing checkout),
  run `npm ci`, then `npm run build:pages`, publish `out/` as a fresh orphan `gh-pages` commit
  exactly as in `README.md`, and run the health check above against the public URL. Last
  drilled on 2026-12-31 for the `hardware-realism-full-build` task: fresh `out/` export (69
  files, 14 HTML) was published to `gh-pages` commit
  `3c4becf95f9d4a0ae31c1d30e7396c7f033569df`; live HTML matched all 9 asset hashes from the
  fresh export and its page chunk contained the new Full build view; 13/13 HTTP checks
  passed (routes and prefixed assets 200, `.nojekyll` 200, unknown path 404 with the custom
  page); and a 24/24 live browser smoke pass covered Full build, the note dialog and all
  routes with zero failed or external requests (evidence in `docs/verification.md`).
