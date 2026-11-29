# package-publisher

Publishes `@buildproveship/config` to GitHub Packages. The package belongs to the buildproveship org, so the built-in
`GITHUB_TOKEN` of a workflow in this org is the only credential needed; nothing is stored here.

Flow: the `pamirascent/code-governance` release workflow packs the tarball, attests it, attaches it to the GitHub
Release and dispatches `publish.yml` here with the tag. `publish.yml` verifies the attestation (built by that repo's
release workflow, for that tag) and the package name and version, then publishes.

One-time setup: package settings, Manage Actions access, add this repository with the Write role.
