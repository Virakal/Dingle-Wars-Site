# Visual tests

A Playwright suite that screenshots seven Dingle Wars pages at desktop, tablet and mobile widths and fails when one changes. The code is in `tests/visual/` and the config is `playwright.config.ts`.

## How it works

The tests run on your machine with `yarn`. Hugo serves the site on `localhost:1313`, and the browser runs in a Docker container (the `playwright` service in `compose.yml`), so screenshots render with the same fonts on every machine. Both start before the tests and stop afterwards, whether or not the tests pass.

## Running

```
yarn test:visual
```

Hugo must be on your `PATH` (`mise install` provides it), and Docker must be running.

To run one test, add `--grep`, for example `yarn test:visual --grep home`. To run one width, add `--project mobile` (or `desktop`, `tablet`).

A failure writes the expected, actual and diff images under `test-results/` and an HTML report under `playwright-report/` (open it with `yarn playwright show-report`). Both folders are ignored by git.

## Updating baselines

Baselines live in `tests/visual/pages.spec.ts-snapshots/`. When a visual change is intended:

1. Run `yarn test:visual:update`. To update one test, add `--grep <name>`.
2. Open every changed image and check it shows what you meant to change, and nothing else.
3. Commit the images with the change that caused them.

## Adding a page

Add it to the `pages` list in `tests/visual/pages.spec.ts`, then run `yarn test:visual:update --grep <name>` to create its baselines and review them.

## Notes

- The site has no login and no database, and its content is fictional, so nothing is masked by default. `expectPageScreenshot` still masks mail links, avatars, iframes and anything with a `data-visual-mask` attribute.
- Requests to anything other than `localhost` are blocked, so maps, analytics and web fonts can't change a baseline.
- Full-page screenshots don't capture the sidebar past the first screen on desktop and tablet, because the theme scrolls it inside a fixed-height box.
- Playwright's version must match the image tag in `compose.yml`, and both are pinned at `1.65.1`.
