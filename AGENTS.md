# Maintainer notes for automation / agents

## `demo/` is not a Yarn workspace

The [`demo/`](./demo) directory is a **separate Yarn project** (its own `package.json` and `yarn.lock`) that shows how consumers wire up Jest and the published packages. It must **not** be added to the root workspace packages in [`pnpm-workspace.yaml`](./pnpm-workspace.yaml).

Dependency rules for that folder live in [`demo/AGENTS.md`](./demo/AGENTS.md). When changing demo wiring or root workspaces, read that file first.

- Security issues should be reported via [Grafana's security issue reporting page](https://grafana.com/legal/report-a-security-issue/) and not directly in this repository.
