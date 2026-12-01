# package-publisher

Publishes `@buildproveship/config` to GitHub Packages. The package belongs to the buildproveship org, so the built-in
`GITHUB_TOKEN` of a workflow in this org is the only credential needed; nothing is stored here.

Flow: the `pamirascent/code-governance` release workflow packs the tarball, attests it, attaches it to the GitHub
Release and dispatches `publish.yml` here with the tag. `publish.yml` verifies the attestation (built by that repo's
release workflow, for that tag) and the package name and version, then publishes.

`publish.yml` is a thin caller of `reusable-attested-publish.yml` in `pamirascent/code-governance`, pinned `@v14.3.0` (owner ruling, 1 Dec 2026: every repo keeps only thin callers); the steps live there.

There is no pull-request CI (owner CI decision, 1 Dec 2026, RRDPLAT-187): the husky pre-push hook runs `npm run check` (actionlint on the workflow, then the guardrails) and is the gate. `npm install` then `npm run prepare` installs the hooks; `brew install actionlint` is required. Never bypass a hook.

One-time setup: package settings, Manage Actions access, add this repository with the Write role.
