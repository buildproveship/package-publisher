# package-publisher

Publishes `@buildproveship/config` to GitHub Packages. The package belongs to the buildproveship org, so the built-in
`GITHUB_TOKEN` of a workflow in this org is the only credential needed; nothing is stored here.

Flow: the `pamirascent/code-governance` release workflow packs the tarball, attests it, attaches it to the GitHub
Release and dispatches `publish.yml` here with the tag. `publish.yml` verifies the attestation (built by that repo's
release workflow, for that tag) and the package name and version, then publishes.

`publish.yml` is a thin caller of `reusable-attested-publish.yml` in `pamirascent/code-governance`, pinned by commit SHA. Duplicate dispatches for a tag serialize without interrupting an active publish.

Ready PRs to main run the same-commit reusable Linux ARM64 workflow, including documentation changes.
It scans PR commits with gitleaks, caches the pnpm store and runs `pnpm run check` (actionlint, contract tests and guardrails).

Use Node satisfying `engines.node` and the pnpm pin in [package.json](package.json). Install actionlint and gitleaks
(`brew install actionlint gitleaks` on macOS), then run `pnpm install --frozen-lockfile --ignore-scripts` and
`pnpm run prepare` to install hooks explicitly. Never bypass a hook.

One-time setup: package settings, Manage Actions access, add this repository with the Write role.
