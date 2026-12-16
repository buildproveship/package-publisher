#!/usr/bin/env bash
# Test classification: unit
# Review status: Not Reviewed
# Evidence: synthetic
# Scope: require the patched Node runtime in the publish workflow.
set -euo pipefail
grep -Eq '^[[:space:]]+node-version: 24[.]24[.]0$' .github/workflows/publish.yml
