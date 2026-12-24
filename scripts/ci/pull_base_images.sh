#!/usr/bin/env bash
# CI-DOCKER-02: pull every `FROM` image of a Dockerfile before `docker build`, retrying a
# throttled pull with backoff.
#
# The base image comes from public.ecr.aws, pinned by digest (CI-DOCKER-01, Dockerfile).
# Anonymous pulls there are rate limited per source IP, and GitHub's hosted runners share
# their IPs, so on 2026-12-24 both 02 Build and 05 Security failed on main with
# `429 Too Many Requests` fetching the python:3.11-slim manifest -- before any of this
# repository's own code was built. The throttle is short-lived, so a retry with backoff
# rides it out; `docker build` then finds the image locally (it does not re-pull without
# `--pull`), so the build itself makes no registry request for the base image.
#
# Only the image references written in the Dockerfile are pulled -- the same digests the
# build would fetch -- so this changes when the bytes are fetched, not which bytes.
#
# Usage: scripts/ci/pull_base_images.sh [Dockerfile] [attempts]
set -euo pipefail

dockerfile="${1:-Dockerfile}"
attempts="${2:-5}"

# `FROM [--platform=...] image [AS name]`; skip references to an earlier stage by name.
mapfile -t images < <(
  awk 'toupper($1) == "FROM" {
         i = 2; if ($i ~ /^--/) i++;
         print $i
       }' "$dockerfile" | sort -u
)
stages=$(awk 'toupper($1) == "FROM" && toupper($(NF-1)) == "AS" { print $NF }' "$dockerfile")

for image in "${images[@]}"; do
  if grep -qxF -- "$image" <<<"$stages"; then
    continue
  fi
  delay=10
  for ((n = 1; n <= attempts; n++)); do
    if docker pull --quiet "$image"; then
      break
    fi
    if ((n == attempts)); then
      echo "::error::Could not pull base image $image after $attempts attempts."
      exit 1
    fi
    echo "::warning::Pull of $image failed (attempt $n of $attempts); retrying in ${delay}s."
    sleep "$delay"
    delay=$((delay * 2))
  done
done
