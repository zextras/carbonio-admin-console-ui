# Updating the e2e package dependencies: findings

Checked on 2026-12-11 against the npm registry and the repository on branch `e2e-tests-setup`. Nothing was changed.

## Where each package stands

| Package | Now | Latest | What it involves |
|---|---|---|---|
| `@playwright/test` | 1.65.2 | 1.66.0 | The root `playwright` has to move with it (see below). 1.66.0 was released on 2026-12-10. |
| `allure-playwright` | 2.15.1 | 3.16.0 | Major version. The `allure` object that `TestsLogic/allure.ts` imports is deprecated and marked for removal. |
| `eslint` | ^9.39.5 | 10.16.0 | Major version. It works here, but the root and the other 14 workspaces stay on ESLint 9. |
| `typescript-eslint` | ^8.74.0 | 8.75.0 | Version change only. |
| `eslint-plugin-playwright` | ^2.12.2 | 2.12.2 | Already the latest. |

## Playwright is tied to the whole repository

The last line of `README.md` pins `@playwright/test` to the version that `playwright` has in `pnpm-lock.yaml`, so one Chromium build serves both the browser unit tests (Vitest) and this suite. Moving to 1.66.0 means:

- the root `playwright` must also resolve to 1.66.0 in the lockfile. The `^1.61.1` ranges in the root and app manifests already allow it, so only the lockfile changes (`pnpm update -r playwright`);
- the browsers must be downloaded again;
- the browser unit tests of every app then run on the new Chromium (160.0.8195.19).

`@vitest/browser-playwright` 5.1.2 accepts any `playwright` version (`"playwright": "*"`).

## Breaking changes checked

### Playwright 1.66

None apply here:

- `locator.waitForFunction()` now awaits async predicates: not used in the e2e package or the apps.
- Aria snapshots now include `[required]`: no aria snapshot assertions anywhere.
- Cookies added with a `url` now get the RFC 6265 default path: `TestsLogic/sessions.ts` sets `path: '/'` explicitly, and the cookie in `ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI.ts` (`restoreAdminSession`) uses `url: server.adminUrl`, which has no path, so the default path stays `/`.
- No screenshot assertions (`toHaveScreenshot`) anywhere, so the new Chromium cannot shift baselines.

### ESLint 10

None touch `eslint.config.mjs`:

- It is already flat config.
- Node is 26 (`.nvmrc`), above the new minimum of 20.19.
- It does not use `eslint:recommended`, so the three newly recommended rules do not apply.
- No `eslint-env` comments and no JSX in the package.
- Both plugins accept ESLint 10: `eslint-plugin-playwright` needs `>=8.40.0`, `typescript-eslint` 8.75.0 accepts `^8.57.0 || ^9.0.0 || ^10.0.0`.

The open question is whether this package should be the only one on ESLint 10. The root has `eslint` and `@eslint/js` at ^9.39.5, and so do the other workspaces.

### Allure 3

- `detail` and `suiteTitle`, the two options in `playwright.config.ts`, are still valid.
- The results still open in Allure Report 2 (`allure` CLI) and Allure Report 3 (`npx allure`).
- `allure-playwright` 3.12 and later needs `@playwright/test` 1.62 or newer; 1.66.0 satisfies it.
- `import {allure} from 'allure-playwright'` still works but is deprecated "for removal". The replacement is the runtime API in `allure-js-commons`. Its `allure-js-commons/sync` entry point exports `suite`, `parentSuite` and `severity` as synchronous functions, which keeps `adminSuite()` and `smokeSuite()` synchronous, so their 16 call sites in the spec files do not change.
- Test identity changes: Allure 3 builds the full name from `file:line:column` by default, where 2 used the file and the test titles. Without `useLegacyFullName: true` every test gets a new identity, which would probably cut it off from the history of earlier runs. This only matters if history is kept between runs.

## Proposed plan

1. `packages/e2e/package.json`: set the versions above, keeping the current style (exact for `@playwright/test` and `allure-playwright`, caret for the rest). Add `allure-js-commons` 3.16.0 as a dev dependency.
2. `pnpm-lock.yaml`: make the root `playwright` resolve to 1.66.0 (`pnpm update -r playwright`).
3. `TestsLogic/allure.ts`: import `suite`, `parentSuite` and `severity` from `allure-js-commons/sync` instead of the deprecated `allure` object.
4. `playwright.config.ts`: add `useLegacyFullName: true` to the `allure-playwright` options, unless report history does not matter.
5. `README.md`: update the pinned version in the last line.
6. Checks: `pnpm install`; `pnpm --filter @zextras/admin-ui-e2e type-check` and `lint:e2e`; `pnpm test` (browser unit tests on the new Chromium); `pnpm --filter @zextras/admin-ui-e2e e2e:browsers`; `pnpm e2e --grep=@smoke` against a k3d; a look at the files in `allure-results/`.

## Not verified

- **Jenkins**: the `Jenkinsfile` calls the shared `uiPipeline` with `usePlaywright: true`. Whether that installs browsers from this lockfile or pins its own Playwright version is not visible from this repository.
- **The e2e suite itself**: it needs a Carbonio server, so it has not been run with the new versions.
- **Renovate**: `.github/renovate.json` is disabled (`"enabled": false`), so these updates will not arrive on their own.

## Open decision

ESLint: move this package to 10 now while the rest of the repository stays on 9, or keep it on 9 until the whole repository moves together.
