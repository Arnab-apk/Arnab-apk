# Arnab Mandal · Profile grid

The complete profile renders from `README.md`, `PROFILE.md`, `REPOSITORIES.md` and `assets/grid/`. The included charts are dated snapshots. No server, client script, external image host, paid service or personal token is required. All commands below run from the repository root with Node.js 22 or 24.

## Publish or install

If the profile is already committed locally, review the commit on the **arnab** branch. In the user's nested Windows checkout this is the repository inside the outer master checkout. Push only the profile branch when ready.

```powershell
Set-Location -LiteralPath 'D:\projects\work\Readme\Arnab-apk'
git status --short --branch
git show --stat -1
node --test scripts/grid.test.mjs
node scripts/build.mjs --check
git push origin arnab
```

For a fresh installation from the archive, extract it separately. Clone the public profile and copy the contents of the extracted `profile` folder into the clone, including the hidden `.github` directory. Merge the directories so existing scripts and artwork remain intact. Keep the separate `source` directory outside the repository. For a static install, copy only `README.md`, `PROFILE.md`, `REPOSITORIES.md` and `assets/grid/`.

```powershell
git clone --branch arnab https://github.com/Arnab-apk/Arnab-apk.git profile-clone
Get-ChildItem -LiteralPath .\profile -Force | Copy-Item -Destination .\profile-clone -Recurse -Force
Set-Location .\profile-clone
node --test scripts/grid.test.mjs
node scripts/build.mjs --check
git add README.md PROFILE.md REPOSITORIES.md GRID-SETUP.md assets/grid scripts/*.mjs scripts/projects.json scripts/forks.json scripts/snapshot.json scripts/stack.json .github/workflows/refresh-grid.yml
git diff --cached --stat
git commit -m "Build contribution-grid profile with linked project cards"
git push origin arnab
```

GitHub displays the root README of the public [Arnab-apk/Arnab-apk](https://github.com/Arnab-apk/Arnab-apk) repository on [the profile](https://github.com/Arnab-apk). The default branch at inspection was `arnab`. A push to `master` alone will not update that page. If branch rules require review, publish the commit on a feature branch and open a pull request into `arnab`.

## Files and editing

| Path | Purpose |
| --- | --- |
| `README.md` | Animated panels and linked contact buttons |
| `PROFILE.md` | Accessible text version with contact links, project details, release and commit |
| `assets/grid/portfolio.svg`, `assets/grid/linkedin.svg`, `assets/grid/email.svg` and their `-small.svg` versions | Contact buttons |
| `assets/grid/hero.png`, `assets/grid/hero-small.png` | Headers rendered from the supplied green grid avatar |
| `assets/grid/hero.svg`, `assets/grid/hero-small.svg` | Self-contained animated headers with embedded PNG and a highlight that follows the name |
| `assets/grid/stack.svg`, `assets/grid/stack-small.svg` | Labeled technology logos in eight or four columns |
| `assets/grid/about.svg`, `assets/grid/about-small.svg` | About panel |
| `assets/grid/stats.svg`, `assets/grid/stats-small.svg` | Repository and primary language charts |
| `assets/grid/contributions.svg`, `assets/grid/contributions-small.svg` | Calendar and summary |
| `assets/grid/projects.svg`, `assets/grid/projects-small.svg` | Project heading |
| `assets/grid/uma.svg`, `assets/grid/uma-small.svg` | Featured project |
| `assets/grid/market-events.svg`, `assets/grid/shenron.svg`, `assets/grid/roomi.svg`, `assets/grid/model-studyplace.svg` | Individually linked project cards |
| `assets/grid/<section>-motion.svg`, `assets/grid/<section>-motion-small.svg` | Animated counterparts for about, stack, stats, contributions, projects, uma and footer. The remaining four project cards each have a desktop motion SVG that scales to fit. |
| `assets/grid/footer.svg`, `assets/grid/footer-small.svg` | Link to the text version and supporting project links |
| `scripts/sequence.mjs` | Shared timing, concentric portrait bands, seeded tile pattern, terminal and footer |
| `scripts/build.mjs` | Contact links, Markdown, alt text and consistency checks |
| `scripts/projects.json` | Project descriptions, repositories and stacks. Keep Uma first for the featured layout. |
| `scripts/forks.json` | Curated forks grouped by use. Each card opens the fork. The catalog heading opens the longer project ideas and upstream links in `PROFILE.md`. |
| `scripts/cards.mjs`, `scripts/draw.mjs` | About copy, line wrapping, icons, SVG shapes and palette |
| `scripts/data.mjs`, `scripts/snapshot.json`, `scripts/charts.mjs` | Public data loader, saved aggregates and chart renderer |
| `scripts/hero.mjs`, `scripts/letters.mjs` | Optional header renderer and shared pixel alphabet |
| `scripts/motion.mjs`, `scripts/stack.json` | SVG animation and local logo paths |
| `scripts/grid.test.mjs` | Offline tests for filtering, calendar validation, streaks and link coverage |
| `scripts/showcase.mjs`, `scripts/showcase.json`, `.github/workflows/showcase.yml` | Automatic project cards, their settings and the daily run |
| `.github/workflows/refresh-grid.yml` | Optional weekly refresh and manual dispatch |
| `GRID-SETUP.md` | This guide |

Edit the source files, then run `node scripts/build.mjs` and commit the generated files together. The default build is offline. The workflow checks for manual changes to generated files before refreshing. A direct edit to the README or a generated SVG will stop that check until the change is reflected in source and rebuilt.

The two ready-to-use PNGs contain the portrait. To recreate them, place the supplied green avatar at `../source/avatar.png` or pass its actual path. Only this optional step needs a package. Use a machine with Consolas installed to match the supplied type.

```powershell
npm install --no-save --no-package-lock @resvg/resvg-js@2.6.2
node scripts/hero.mjs ../source/avatar.png
node scripts/build.mjs
node scripts/build.mjs --check
```

Do not commit `node_modules`. If the identity changes, update the pixel glyphs in `scripts/letters.mjs`, the image text in `scripts/hero.mjs` and its text equivalents in `scripts/build.mjs`.

## Automatic project cards

`.github/workflows/showcase.yml` runs every day at 02:37 UTC (08:07 IST). When one of your new repositories looks finished, it takes the place of the smaller card that was updated longest ago. The same code draws every card, so the style stays the same. Uma keeps the wide card. One card changes per run at most, and nothing is published if a test fails.

A new repository is shown when it is public, not a fork and made on or after the `since` date in `scripts/showcase.json`, and it has all of these:

- a README of 1,500 characters or more
- 5 or more code files
- 5 or more commits by you
- no `.env` file in the repo
- an About line, or a first README paragraph, that fits the card

It also needs 3 of these 8 signs: a full README (5,000 characters), a picture or demo in the README, tests, automatic checks, a licence, a release, a live link in the About box, 25 commits. Course, practice and test repositories are left out.

| To | Do this |
| --- | --- |
| Show a project now, old ones included | **Actions → Show new projects → Run workflow**, then type its repository name |
| Choose which card leaves | Type that repository in the second box of the same form |
| Undo a swap | Run the same form with the old project's name. Its card comes back word for word |
| Never remove a card | Add `"keep": true` to it in `scripts/projects.json` |
| Never show a repository | Add the topic `no-showcase` to it |
| Write the card text yourself | Add the repository under `cards` in `scripts/showcase.json` with `name`, `description`, `stack` or `color` |
| See why a project was not chosen | Open the latest run. Its summary lists what each new repository is missing |

Projects that leave are saved under `past` in `scripts/showcase.json` and listed under **Earlier projects** in `REPOSITORIES.md`. They don't return by themselves. `node scripts/showcase.mjs --dry` prints the next decision and changes nothing.

## Fork catalog

Choose a public fork from the **Forks** section of `REPOSITORIES.md`. In `scripts/forks.json`, use the exact repository name for `repo` and the original project's owner and repository for `upstream`. Keep `use` within two lines of 40 characters each. Put the longer example in `idea`. The order in the file determines the card pairs. The weekly directory refresh lists all forks and leaves these selections intact.

Run `node scripts/build.mjs` followed by `node --test scripts/grid.test.mjs` to check the cards against the public directory. If you remove or rename a fork, remove its old `assets/grid/fork-<lowercase repo>.svg` too.

## Motion and logos

The portrait opens from the center. Scattered squares resolve into the name from left to right. The terminal prints each line, the repository bars drop into place, and the calendar fills by week. The project cards enter in sequence. The footer links to the text version. Its green tiles are decorative.

Each panel runs its own 14-second build and hold loop in an SVG image. Loading, scrolling and image caching can shift timing between panels. The logo highlights, cursor, route and equalizer have independent cycles. All motion is optional. The README selects a fully drawn static image when reduced motion is enabled or a client ignores picture sources. No scripts or external requests are embedded in the graphics.

Reorder or remove tools in `scripts/stack.json` and run `node scripts/build.mjs`. Labels appear in the graphic, image alt text and text version. The selected paths come from [Simple Icons 16.41.0](https://www.npmjs.com/package/simple-icons/v/16.41.0) under [CC0](https://github.com/simple-icons/simple-icons/blob/16.41.0/LICENSE.md). Logos identify the tools used. Trademarks belong to their owners. No icon service or runtime package is required.

## Data and refresh

- [GitHub public repositories](https://api.github.com/users/Arnab-apk/repos?type=owner&per_page=100) are paginated and filtered to public, owned non-forks. The total covers all creation dates. The chart uses UTC creation quarters for the latest eight quarters, including the partial current one. Only repositories that still exist publicly count.
- The language chart uses one primary language per classified non-fork. It omits null languages. Labels are counts and the grid approximates the distribution across 100 tiles. The full breakdown is in the text version. This does not measure expertise or lines of code.
- The [public GitHub calendar](https://github.com/users/Arnab-apk/contributions) supplies daily levels and counts, including any anonymized activity GitHub chooses to show. The script checks contiguous dates, tooltip counts and the visible total. An active day has at least one contribution. A streak is consecutive active dates inside that window. Ties highlight the first run. The final day can be incomplete.
- Run `node scripts/build.mjs --refresh` to fetch both sources, then `node scripts/build.mjs --check`. Compare the dates, totals, chart and links before committing. The calendar HTML is not a stable API. A failed request, changed markup or inconsistent count stops the refresh. GitHub keeps serving the last committed assets.
- The optional workflow runs Monday at 01:43 UTC (07:13 IST), or from **Actions → Refresh profile grid → Run workflow** on the default branch. It requires Actions and permission for the built-in workflow token to push to that branch. No personal secret is needed. Repository rules may block bot pushes. In that case omit the workflow and use the local command and normal review process. Existing Pac-Man and art workflows are independent.

## Visual checks

1. Run `node --test scripts/grid.test.mjs` and `node scripts/build.mjs --check`. Check `git diff --check` before committing.
2. Open the rendered README on a branch and inspect at a desktop width and around 390 px. Verify the avatar, all five cards, Portfolio, LinkedIn, Email, Uma release, Listen Along commit and the text version with a keyboard.
3. Inspect light and dark themes. The panels deliberately stay dark. GitHub controls the surrounding background, image caching, margins and link colors. The app or renderer may fall back to desktop images if it ignores the picture media condition. Paired 420 px cards wrap when space runs out. SVG text width can vary by installed monospace font.
4. The terminal and grid lettering are illustrations. There are no simulated commit IDs, interactive charts, embedded HTML widgets or scripts in images. Links wrap cards at the Markdown level. The native GitHub contribution graph below the profile is separate.

The source text was checked against [the original profile revision](https://github.com/Arnab-apk/Arnab-apk/blob/14970e839a6b94634073c8f96e9cd374c56facd9/README.md) and the five repositories linked from it. Shenron is the profile's label for the repository that describes the Skippy collaborative IDE. The project cards preserve the profile author's descriptions of their own contributions.
