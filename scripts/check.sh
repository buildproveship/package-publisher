#!/bin/sh
# The repository's one gate, run by the pre-push hook (`pnpm run check`): actionlint and supply-chain contract tests.
# The tool is required: a missing one fails the check (brew install actionlint).
set -eu
cd "$(dirname "$0")/.."
command -v actionlint >/dev/null 2>&1 || { echo "check: actionlint is not installed (brew install actionlint)" >&2; exit 1; }
actionlint
bash tests/node-version.test.sh
