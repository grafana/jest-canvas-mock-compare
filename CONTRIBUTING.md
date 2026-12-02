# Contributing

Thanks for your interest in improving this project.

## License

This project is licensed under the [Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0) (see [LICENSE](./LICENSE)). Contributions you submit will be under the same license.

## Development setup

Install [mise](https://mise.jdx.dev/getting-started.html), then run `mise trust` and `mise install` to install the versions pinned in `mise.toml`. Activate mise in your shell, or prefix commands with `mise exec --`. The Node pin matches `.nvmrc`; the pnpm pin matches `packageManager` in `package.json`.

- [Node.js](https://nodejs.org/) 20 or newer
- [pnpm](https://pnpm.io/) 10 (see `packageManager` in the root `package.json`)

```bash
pnpm install
pnpm test
pnpm build
pnpm lint
pnpm typecheck
```

### Repository layout

- `packages/jest-canvas-mock-compare` — Jest matchers and types (small publishable surface).
- `packages/jest-canvas-mock-compare-viewer` — Vite UI and `jest-canvas-mock-compare` CLI.
- [`demo`](./demo) — Standalone Yarn project (not a root workspace) with a Jest + TS example. After `pnpm install` at the repo root, run `pnpm demo:install` once, then `pnpm demo:test` / `pnpm demo:viewer`.

Run workspace-specific scripts with `pnpm --filter <package-name> <script>` for packages under `packages/*`.

Internal package dependencies use `workspace:*` so pnpm always resolves them locally. When packing or publishing, pnpm replaces this with the exact workspace package version.

## Pull requests

- Keep changes focused and match existing style (formatting, naming, test patterns).
- Add or update tests when behavior changes.
- Ensure `pnpm test`, `pnpm build`, `pnpm lint`, and `pnpm typecheck` pass locally before opening a PR.

See [PULL_REQUEST_TEMPLATE.md](./.github/PULL_REQUEST_TEMPLATE.md) for the review checklist.

## Reporting issues

Use GitHub Issues and choose the bug or feature template under [`.github/ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/). For security-sensitive reports, see [SECURITY.md](./SECURITY.md).

## Releases

Published packages use semantic versioning independently (`jest-canvas-mock-compare` and `jest-canvas-mock-compare-viewer` may diverge).

For changes that require a release:

- Run `pnpm changeset` and select the affected packages and appropriate version bumps.
- Run `pnpm changeset version` to apply package versions, internal dependency updates, and changelogs, then run `pnpm install` to update the lockfile.
- Commit the versioned changes and lockfile with the change. The version command consumes the Changeset files.
- Merging to `main` triggers the Release workflow, which publishes unpublished package versions to npm. `prepublishOnly` runs `build` and `test` for each package.

The workflow uses [Changesets](https://github.com/changesets/changesets). Automated release PR creation requires the repository setting that allows GitHub Actions to create pull requests; until enabled, apply versions locally as above. Local publishing is not needed.
