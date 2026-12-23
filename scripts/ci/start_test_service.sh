#!/usr/bin/env bash
# Start a throwaway Postgres or Redis for a CI job, and return once it is healthy.
#
#   scripts/ci/start_test_service.sh postgres|redis
#
# WHY NOT A `services:` BLOCK. GitHub pulls a service image before any step runs and from the one
# registry the block names, so nothing can recover when that registry refuses. Both have: Docker Hub
# on 2026-12-17 (429) and public.ecr.aws on 2026-12-23 ("Data limit exceeded"). Those limits are
# counted against runner addresses shared with other GitHub users. 03 Deploy refuses a commit whose
# PR check failed, so each refusal also stopped a backend deploy.
#
# THE SOURCE CAN CHANGE, THE IMAGE CANNOT. The digest is the hash of the image's own manifest, and
# docker rejects anything that does not match it. All three registries serve these digests.
set -euo pipefail

REGISTRIES=(
  public.ecr.aws/docker/library
  mirror.gcr.io/library
  docker.io/library
)
ROUNDS=2
PULL_TIMEOUT=120
HEALTH_TIMEOUT=90

service="${1:-}"
case "$service" in
  postgres)
    # Production reports server_version 17.6: stay on major 17.
    image='postgres:17-alpine@sha256:af0fdbc877fc571fd90e131fc083cd84b6ab35e2123a34192592c016cffb8428'
    # `-h 127.0.0.1` matters. While it initialises, the image runs a temporary server on the unix
    # socket only, and a socket check would call that one ready.
    run_args=(
      -p 5432:5432
      -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=postgres
      --health-cmd 'pg_isready -h 127.0.0.1 -U postgres -d postgres'
    )
    ;;
  redis)
    image='redis:7-alpine@sha256:7f7d30b7fdd09467bac58198a1f166dd69789d348d4fe859cccb20e0cf287fbe'
    run_args=(-p 6379:6379 --health-cmd 'redis-cli ping')
    ;;
  *)
    echo "usage: $0 postgres|redis" >&2
    exit 2
    ;;
esac

pulled=''
for ((round = 1; round <= ROUNDS; round++)); do
  for registry in "${REGISTRIES[@]}"; do
    if timeout "$PULL_TIMEOUT" docker pull --quiet "$registry/$image"; then
      pulled="$registry/$image"
      break 2
    fi
    echo "::warning::$registry did not serve $service (round $round of $ROUNDS)"
  done
  if ((round < ROUNDS)); then sleep 10; fi
done
if [[ -z "$pulled" ]]; then
  echo "::error::No registry served $service. Tried: ${REGISTRIES[*]}"
  exit 1
fi

name="ci-$service"
docker run --detach --name "$name" --health-interval 2s --health-timeout 5s --health-retries 30 \
  "${run_args[@]}" "$pulled" >/dev/null

deadline=$((SECONDS + HEALTH_TIMEOUT))
until [[ "$(docker inspect --format '{{.State.Health.Status}}' "$name")" == healthy ]]; do
  if ((SECONDS >= deadline)); then
    echo "::error::$service was not healthy after ${HEALTH_TIMEOUT}s"
    docker logs "$name"
    exit 1
  fi
  sleep 1
done
echo "$service is ready (from ${pulled%%/*})"
